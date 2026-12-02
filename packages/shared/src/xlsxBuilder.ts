export type XlsxCellStyle = "default" | "header" | "total" | "title" | "section";
export type XlsxCellFormat = "text" | "number" | "currency" | "percent";

export interface XlsxCellInput {
  value?: string | number | boolean | null;
  formula?: string;
  result?: number;
  style?: XlsxCellStyle;
  format?: XlsxCellFormat;
}

export interface XlsxWorksheetSpec {
  name: string;
  rows: XlsxCellInput[][];
}

const FORMULA_INJECTION_REGEX = /^\s*[=+\-@\t\r]/;
const INVALID_XML_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

/**
 * Prevents spreadsheet formula injection (CSV/Excel CWE-1236) on untrusted strings.
 */
export function sanitizeSpreadsheetCell(value: string): string {
  const cleaned = value.replace(INVALID_XML_CHARS_REGEX, "");
  if (!cleaned) return "";
  return FORMULA_INJECTION_REGEX.test(cleaned) ? `'${cleaned}` : cleaned;
}

function escapeCsvValue(raw: string | number | boolean | null | undefined): string {
  if (raw === null || raw === undefined) return "";
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? String(raw) : "";
  }
  if (typeof raw === "boolean") {
    return raw ? "TRUE" : "FALSE";
  }
  const safe = sanitizeSpreadsheetCell(String(raw));
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Generates a formula-injection-safe UTF-8 BOM CSV document from tabular rows.
 */
export function buildSanitizedCsv(
  rows: Array<Array<string | number | boolean | null | undefined>>
): string {
  const lines = rows.map((row) => row.map(escapeCsvValue).join(","));
  return `\uFEFF${lines.join("\r\n")}`;
}

function escapeXml(value: string): string {
  return value
    .replace(INVALID_XML_CHARS_REGEX, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sanitizeSheetName(raw: string, fallbackIndex: number): string {
  const cleaned = raw.replace(/[\\/*?:[\]]/g, " ").trim().slice(0, 31);
  return cleaned || `Sheet${fallbackIndex}`;
}

function colIndexToLetters(colIndex: number): string {
  let n = colIndex + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function resolveStyleIndex(cell: XlsxCellInput): number {
  if (cell.style === "title") return 6;
  if (cell.style === "header") return 1;
  if (cell.style === "section") return 7;
  if (cell.style === "total") {
    return cell.format === "currency" ? 4 : 2;
  }
  if (cell.format === "currency") return 3;
  if (cell.format === "percent") return 8;
  if (cell.format === "number" || typeof cell.value === "number") return 5;
  return 0;
}

function buildWorksheetXml(spec: XlsxWorksheetSpec): string {
  const colCount = spec.rows.reduce((max, row) => Math.max(max, row.length), 1);
  const colWidths = new Array<number>(colCount).fill(14);

  const rowXmlList: string[] = [];

  spec.rows.forEach((row, rIdx) => {
    const rowNumber = rIdx + 1;
    const isTitle = row.some((c) => c.style === "title");
    const isHeader = row.some((c) => c.style === "header");
    const heightAttr = isTitle ? ' ht="26" customHeight="1"' : isHeader ? ' ht="22" customHeight="1"' : "";

    const cellXmlList: string[] = [];
    row.forEach((cell, cIdx) => {
      const ref = `${colIndexToLetters(cIdx)}${rowNumber}`;
      const styleIdx = resolveStyleIndex(cell);

      if (cell.formula) {
        const safeFormula = escapeXml(cell.formula);
        const valText =
          typeof cell.result === "number" && Number.isFinite(cell.result)
            ? `<v>${cell.result}</v>`
            : "";
        cellXmlList.push(`<c r="${ref}" s="${styleIdx}"><f>${safeFormula}</f>${valText}</c>`);
        colWidths[cIdx] = Math.max(colWidths[cIdx], 16);
        return;
      }

      if (typeof cell.value === "number" && Number.isFinite(cell.value)) {
        const displayLen = String(cell.value).length + (cell.format === "currency" ? 6 : 2);
        colWidths[cIdx] = Math.min(48, Math.max(colWidths[cIdx], displayLen));
        cellXmlList.push(`<c r="${ref}" s="${styleIdx}"><v>${cell.value}</v></c>`);
        return;
      }

      const textVal =
        cell.value === null || cell.value === undefined ? "" : String(cell.value);
      const safeText = sanitizeSpreadsheetCell(textVal);
      colWidths[cIdx] = Math.min(52, Math.max(colWidths[cIdx], safeText.length + 3));
      cellXmlList.push(
        `<c r="${ref}" t="inlineStr" s="${styleIdx}"><is><t>${escapeXml(safeText)}</t></is></c>`
      );
    });

    rowXmlList.push(`<row r="${rowNumber}"${heightAttr}>${cellXmlList.join("")}</row>`);
  });

  const colsXml = colWidths
    .map((width, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${width}" customWidth="1"/>`)
    .join("");

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
    `<cols>${colsXml}</cols>`,
    `<sheetData>${rowXmlList.join("")}</sheetData>`,
    "</worksheet>",
  ].join("");
}

function buildStylesXml(): string {
  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
    '<numFmts count="2">',
    '<numFmt numFmtId="164" formatCode="&quot;₱&quot;#,##0.00"/>',
    '<numFmt numFmtId="165" formatCode="0.0&quot;%&quot;"/>',
    "</numFmts>",
    '<fonts count="4">',
    '<font><sz val="11"/><name val="Calibri"/><color rgb="FF111827"/></font>',
    '<font><b/><sz val="11"/><name val="Calibri"/><color rgb="FF111827"/></font>',
    '<font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFC700"/></font>',
    '<font><b/><sz val="14"/><name val="Calibri"/><color rgb="FF111111"/></font>',
    "</fonts>",
    '<fills count="5">',
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FF111111"/><bgColor indexed="64"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/><bgColor indexed="64"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFFFC700"/><bgColor indexed="64"/></patternFill></fill>',
    "</fills>",
    '<borders count="3">',
    "<border><left/><right/><top/><bottom/><diagonal/></border>",
    '<border><left style="thin"><color rgb="FFE5E7EB"/></left><right style="thin"><color rgb="FFE5E7EB"/></right><top style="thin"><color rgb="FFE5E7EB"/></top><bottom style="thin"><color rgb="FFE5E7EB"/></bottom><diagonal/></border>',
    '<border><left style="thin"><color rgb="FFD4D4D8"/></left><right style="thin"><color rgb="FFD4D4D8"/></right><top style="thin"><color rgb="FF111111"/></top><bottom style="double"><color rgb="FF111111"/></bottom><diagonal/></border>',
    "</borders>",
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>',
    '<cellXfs count="9">',
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>',
    '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>',
    '<xf numFmtId="0" fontId="1" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>',
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>',
    '<xf numFmtId="164" fontId="1" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>',
    '<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>',
    '<xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>',
    '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>',
    '<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>',
    "</cellXfs>",
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>',
    "</styleSheet>",
  ].join("");
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

function buildZipArchive(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  // Fixed valid MS-DOS timestamp (12:00:00, 2026-12-02) for deterministic workbook builds
  const dosTime = (12 << 11) | (0 << 5) | 0;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 2;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const sum = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE method 0
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, sum, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, sum, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of localParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  output.set(eocd, cursor);
  return output;
}

/**
 * Generates a valid multi-sheet OpenXML (.xlsx) Excel workbook without external dependencies.
 */
export function buildXlsxWorkbookBytes(sheets: XlsxWorksheetSpec[]): Uint8Array {
  const safeSheets = (sheets.length > 0 ? sheets : [{ name: "Summary", rows: [[{ value: "No data" }]] }]).map(
    (s, i) => ({
      ...s,
      name: sanitizeSheetName(s.name, i + 1),
    })
  );

  const encoder = new TextEncoder();
  const contentTypeOverrides = safeSheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("");

  const contentTypesXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '<Default Extension="xml" ContentType="application/xml"/>',
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
    contentTypeOverrides,
    "</Types>",
  ].join("");

  const rootRelsXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>',
    "</Relationships>",
  ].join("");

  const sheetNodes = safeSheets
    .map(
      (sheet, i) =>
        `<sheet name="${escapeXml(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    )
    .join("");

  const workbookXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
    `<sheets>${sheetNodes}</sheets>`,
    "</workbook>",
  ].join("");

  const wbRels = safeSheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join("");

  const workbookRelsXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    wbRels,
    `<Relationship Id="rId${safeSheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`,
    "</Relationships>",
  ].join("");

  const entries: ZipEntry[] = [
    { name: "[Content_Types].xml", data: encoder.encode(contentTypesXml) },
    { name: "_rels/.rels", data: encoder.encode(rootRelsXml) },
    { name: "xl/workbook.xml", data: encoder.encode(workbookXml) },
    { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRelsXml) },
    { name: "xl/styles.xml", data: encoder.encode(buildStylesXml()) },
    ...safeSheets.map((sheet, i) => ({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      data: encoder.encode(buildWorksheetXml(sheet)),
    })),
  ];

  return buildZipArchive(entries);
}
