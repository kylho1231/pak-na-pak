import {
  buildSalesSummaryCsvRows,
  buildSalesSummaryReport,
  buildSalesSummaryWorkbookSheets,
  buildSanitizedCsv,
  buildXlsxWorkbookBytes,
  DELIVERY_PARTNERS,
  SAMGYUP_SETS,
  UNLI_PAK_PACKAGES,
  type MenuItem,
  type SalesBranchFilter,
  type SalesSummaryReport,
  type SalesTimeRange,
  type TableReservationRecord,
} from "@pak-na-pak/shared";

export function compileAdminSalesReport(params: {
  timeRange: SalesTimeRange;
  branchFilter: SalesBranchFilter;
  reservations: TableReservationRecord[];
  menuItems: MenuItem[];
  referenceDateIso?: string;
  exportedBy?: string;
}): SalesSummaryReport {
  return buildSalesSummaryReport({
    timeRange: params.timeRange,
    branchFilter: params.branchFilter,
    reservations: params.reservations,
    menuItems: params.menuItems,
    deliveryPartners: DELIVERY_PARTNERS,
    samgyupSets: SAMGYUP_SETS,
    unliPackages: UNLI_PAK_PACKAGES,
    referenceDateIso: params.referenceDateIso,
    exportedBy: params.exportedBy,
  });
}

function triggerBrowserFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildSalesExportFilename(
  report: SalesSummaryReport,
  extension: "xlsx" | "csv"
): string {
  return `pak-na-pak-sales-summary-${report.timeRange}-${report.branchFilter}-${report.generatedDateIso}.${extension}`;
}

export function downloadSalesExcel(report: SalesSummaryReport): string {
  const sheets = buildSalesSummaryWorkbookSheets(report);
  const rawBytes = buildXlsxWorkbookBytes(sheets);
  const safeBuffer = new Uint8Array(rawBytes);
  const blob = new Blob([safeBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const filename = buildSalesExportFilename(report, "xlsx");
  triggerBrowserFileDownload(blob, filename);
  return filename;
}

export function downloadSalesCsv(report: SalesSummaryReport): string {
  const csvContent = buildSanitizedCsv(buildSalesSummaryCsvRows(report));
  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const filename = buildSalesExportFilename(report, "csv");
  triggerBrowserFileDownload(blob, filename);
  return filename;
}
