"use client";

import React, { useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Download,
  CheckCircle2,
  Building2,
  Calendar,
} from "lucide-react";
import type {
  SalesBranchFilter,
  SalesSummaryReport,
} from "@pak-na-pak/shared";
import { downloadSalesCsv, downloadSalesExcel } from "@/lib/salesExport";

interface AdminSalesExportBarProps {
  report: SalesSummaryReport;
  branchFilter: SalesBranchFilter;
  onChangeBranchFilter: (branch: SalesBranchFilter) => void;
}

const BRANCH_OPTIONS: Array<{ id: SalesBranchFilter; label: string }> = [
  { id: "all", label: "All Branches" },
  { id: "san-jose", label: "San Jose Main" },
  { id: "sibalom", label: "Sibalom" },
];

export default function AdminSalesExportBar({
  report,
  branchFilter,
  onChangeBranchFilter,
}: AdminSalesExportBarProps) {
  const [downloadedFeedback, setDownloadedFeedback] = useState<string | null>(null);

  const announceDownload = (label: string) => {
    setDownloadedFeedback(label);
    setTimeout(() => setDownloadedFeedback(null), 3500);
  };

  const handleExcelDownload = () => {
    const filename = downloadSalesExcel(report);
    announceDownload(`Downloaded Excel (${filename})`);
  };

  const handleCsvDownload = () => {
    const filename = downloadSalesCsv(report);
    announceDownload(`Downloaded CSV (${filename})`);
  };

  return (
    <section
      aria-label="Sales summary filters and Excel export"
      className="bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-800 shadow-xl flex flex-col xl:flex-row xl:items-center justify-between gap-4"
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-pak-yellow bg-pak-yellow/10 border border-pak-yellow/25 px-2.5 py-1 rounded-full">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{report.periodLabel} Summary</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-300 bg-zinc-950 border border-zinc-800 px-2.5 py-1 rounded-full">
            <Building2 className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
            <span>{report.branchLabel}</span>
          </span>
        </div>

        <h2 className="font-display font-black text-lg sm:text-xl text-white">
          Sales Summary &amp; Multi-Sheet Excel Report
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Combines storefront &amp; courier volume (
          <strong className="text-zinc-200">
            ₱{report.kpis.posBenchmarkRevenuePhp.toLocaleString()}
          </strong>
          ) with{" "}
          <strong className="text-emerald-400">
            ₱{report.liveMetrics.liveRevenuePhp.toLocaleString()}
          </strong>{" "}
          across {report.liveMetrics.activeBookingsCount} live table bookings into a 4-sheet{" "}
          <code className="font-mono text-zinc-200">.xlsx</code> workbook (Executive Summary, Categories, Couriers, and Reservations Ledger).
        </p>

        {downloadedFeedback && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-xl mt-1"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="truncate">{downloadedFeedback}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
        {/* Branch Filter Tabs */}
        <div
          role="group"
          aria-label="Filter sales summary by branch"
          className="inline-flex bg-zinc-950 p-1 rounded-2xl border border-zinc-800"
        >
          {BRANCH_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={branchFilter === opt.id}
              onClick={() => onChangeBranchFilter(opt.id)}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
                branchFilter === opt.id
                  ? "bg-white text-pak-black shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Download Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExcelDownload}
            className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-black text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-pak-yellow/15 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
          >
            <FileSpreadsheet className="w-4 h-4 stroke-[2.3]" aria-hidden="true" />
            <span>Export Excel (.xlsx)</span>
            <Download className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleCsvDownload}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-zinc-950 hover:bg-zinc-800 text-zinc-200 hover:text-pak-yellow font-bold text-xs px-3.5 py-2.5 rounded-xl border border-zinc-700 hover:border-pak-yellow/60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
            title="Download flat CSV for Google Sheets"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>
      </div>
    </section>
  );
}
