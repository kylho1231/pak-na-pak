import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSalesSummaryCsvRows,
  buildSalesSummaryReport,
  buildSalesSummaryWorkbookSheets,
  estimateReservationSalesPhp,
  parsePartySizeCount,
} from "../packages/shared/src/salesSummary.ts";
import {
  buildSanitizedCsv,
  buildXlsxWorkbookBytes,
  sanitizeSpreadsheetCell,
} from "../packages/shared/src/xlsxBuilder.ts";

const SAMPLE_RESERVATIONS = [
  {
    id: "res-1",
    referenceCode: "PAK-2026-1001",
    branchId: "san-jose",
    branchName: "Pak na Pak - San Jose Main",
    fullName: "Juan Dela Cruz",
    phone: "09171234567",
    email: "juan@example.com",
    partySize: "4 Persons",
    date: "2026-12-02",
    time: "06:00 PM (Dinner Rush)",
    diningType: "Unlimited Samgyupsal Grill — Set B (₱299/head)",
    samgyupSet: "Set B",
    tableId: "table-12",
    tableLabel: "Table 12",
    userId: "user-123456",
    authProvider: "google",
    emailVerified: true,
    status: "confirmed",
    createdAt: "2026-12-02T09:00:00.000Z",
  },
  {
    id: "res-2",
    referenceCode: "PAK-2026-1002",
    branchId: "sibalom",
    branchName: "Pak na Pak - Sibalom Branch",
    fullName: "=CMD('calc')",
    phone: "09181112222",
    email: "troll@example.com",
    partySize: "2 Persons",
    date: "2026-11-30",
    time: "12:00 PM (Lunch)",
    diningType: "Unlimited Chicken & Rice — Unli Pak C (₱299/head)",
    unliPackage: "Unli Pak C",
    notes: "+SUM(1,2) suspicious note",
    userId: "user-789012",
    authProvider: "password",
    emailVerified: true,
    status: "seated",
    createdAt: "2026-11-30T04:00:00.000Z",
  },
  {
    id: "res-3",
    referenceCode: "PAK-2026-1003",
    branchId: "san-jose",
    branchName: "Pak na Pak - San Jose Main",
    fullName: "Cancelled Guest",
    phone: "09190001111",
    email: "cancel@example.com",
    partySize: "5 Persons",
    date: "2026-12-02",
    time: "07:00 PM",
    diningType: "Unlimited Samgyupsal Grill — Set C (₱499/head)",
    samgyupSet: "Set C",
    userId: "user-333333",
    authProvider: "google",
    emailVerified: true,
    status: "cancelled",
    createdAt: "2026-12-02T05:00:00.000Z",
  },
];

test("sanitizeSpreadsheetCell neutralizes CSV/Excel formula injection payloads", () => {
  assert.equal(sanitizeSpreadsheetCell("=CMD('calc')"), "'=CMD('calc')");
  assert.equal(sanitizeSpreadsheetCell("+1+1"), "'+1+1");
  assert.equal(sanitizeSpreadsheetCell("-100"), "'-100");
  assert.equal(sanitizeSpreadsheetCell("@SUM(A1)"), "'@SUM(A1)");
  assert.equal(sanitizeSpreadsheetCell("  =HYPERLINK()"), "'  =HYPERLINK()");
  assert.equal(sanitizeSpreadsheetCell("Maria Clara"), "Maria Clara");
});

test("parsePartySizeCount and estimateReservationSalesPhp calculate exact values and exclude cancelled", () => {
  assert.equal(parsePartySizeCount("4 Persons"), 4);
  assert.equal(parsePartySizeCount("5-6 Persons"), 5);
  assert.equal(estimateReservationSalesPhp(SAMPLE_RESERVATIONS[0]), 1196);
  assert.equal(estimateReservationSalesPhp(SAMPLE_RESERVATIONS[1]), 598);
  assert.equal(estimateReservationSalesPhp(SAMPLE_RESERVATIONS[2]), 0);
});

test("buildSalesSummaryReport adapts across today vs 7d vs 30d and branch filters", () => {
  const todayReport = buildSalesSummaryReport({
    timeRange: "today",
    branchFilter: "all",
    reservations: SAMPLE_RESERVATIONS,
    referenceDateIso: "2026-12-02",
    exportedBy: "owner@paknapak.ph",
  });
  const weekReport = buildSalesSummaryReport({
    timeRange: "7d",
    branchFilter: "all",
    reservations: SAMPLE_RESERVATIONS,
    referenceDateIso: "2026-12-02",
    exportedBy: "owner@paknapak.ph",
  });
  const sjReport = buildSalesSummaryReport({
    timeRange: "7d",
    branchFilter: "san-jose",
    reservations: SAMPLE_RESERVATIONS,
    referenceDateIso: "2026-12-02",
    exportedBy: "owner@paknapak.ph",
  });

  assert.equal(todayReport.liveMetrics.activeBookingsCount, 1);
  assert.equal(todayReport.liveMetrics.liveRevenuePhp, 1196);
  assert.equal(weekReport.liveMetrics.activeBookingsCount, 2);
  assert.equal(weekReport.liveMetrics.liveRevenuePhp, 1794);
  assert.ok(weekReport.kpis.totalRevenuePhp > todayReport.kpis.totalRevenuePhp);
  assert.equal(sjReport.liveMetrics.activeBookingsCount, 1);
});

test("buildXlsxWorkbookBytes produces a valid multi-sheet PKZIP OpenXML workbook", () => {
  const bytes = buildXlsxWorkbookBytes([
    {
      name: "Summary & KPIs",
      rows: [
        [{ value: "Metric", style: "header" }, { value: "Value", style: "header" }],
        [{ value: "Daily Sales" }, { value: 14850, format: "currency" }],
        [{ value: "=EvilPayload()" }, { formula: "SUM(B2:B2)", result: 14850, format: "currency" }],
      ],
    },
    {
      name: "Orders",
      rows: [[{ value: "ID", style: "header" }], [{ value: "ORD-1" }]],
    },
  ]);

  assert.ok(bytes instanceof Uint8Array);
  assert.ok(bytes.length > 500);
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);

  const decoded = new TextDecoder().decode(bytes);
  assert.ok(decoded.includes("xl/workbook.xml"));
  assert.ok(decoded.includes("xl/worksheets/sheet1.xml"));
  assert.ok(decoded.includes("xl/worksheets/sheet2.xml"));
  assert.ok(decoded.includes("Summary &amp; KPIs"));
  assert.ok(decoded.includes("&apos;=EvilPayload()"));
  assert.ok(decoded.includes("<f>SUM(B2:B2)</f>"));
});

test("Sales workbook sheets & CSV sanitize untrusted reservation rows and include 4 sheets", () => {
  const report = buildSalesSummaryReport({
    timeRange: "7d",
    branchFilter: "all",
    reservations: SAMPLE_RESERVATIONS,
    referenceDateIso: "2026-12-02",
    exportedBy: "owner@paknapak.ph",
  });

  const sheets = buildSalesSummaryWorkbookSheets(report);
  assert.equal(sheets.length, 4);

  const xlsxBytes = buildXlsxWorkbookBytes(sheets);
  const xlsxText = new TextDecoder().decode(xlsxBytes);
  assert.equal(xlsxBytes[0], 0x50);
  assert.equal(xlsxBytes[1], 0x4b);
  assert.ok(xlsxText.includes("Executive Summary"));
  assert.ok(xlsxText.includes("Category Sales"));
  assert.ok(xlsxText.includes("Delivery &amp; Couriers"));
  assert.ok(xlsxText.includes("Reservations Ledger"));
  assert.ok(xlsxText.includes("&apos;=CMD(&apos;calc&apos;)"));
  assert.ok(xlsxText.includes("&apos;+SUM(1,2) suspicious note"));

  const csvText = buildSanitizedCsv(buildSalesSummaryCsvRows(report));
  assert.ok(csvText.startsWith("\uFEFF"));
  assert.ok(csvText.includes("Pak na Pak"));
  assert.ok(csvText.includes("'=CMD('calc')"));
  assert.ok(csvText.includes("'+SUM(1,2) suspicious note"));
});
