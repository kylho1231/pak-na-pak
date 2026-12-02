import type {
  DeliveryPartner,
  MenuItem,
  SamgyupSetCode,
  SamgyupSetDetail,
  TableReservationRecord,
  UnliPakCode,
  UnliPakDetail,
} from "./types";
import type { XlsxCellInput, XlsxWorksheetSpec } from "./xlsxBuilder";

export type SalesTimeRange = "today" | "7d" | "30d";
export type SalesBranchFilter = "all" | "san-jose" | "sibalom";

export interface CategorySalesRow {
  category: string;
  orders: number;
  revenuePhp: number;
  sharePercent: number;
  colorClass: string;
}

export interface CourierSalesRow {
  id: string;
  name: string;
  tagline: string;
  trips: number;
  sharePercent: number;
  avgMinutes: number;
  status: "Active" | "Busy";
}

export interface ReservationSalesRow {
  referenceCode: string;
  date: string;
  time: string;
  branchName: string;
  tableLabel: string;
  fullName: string;
  phone: string;
  diningType: string;
  guestCount: number;
  estimatedRevenuePhp: number;
  status: TableReservationRecord["status"];
  menuSelection: string;
  notes: string;
}

export interface SalesSummaryReport {
  timeRange: SalesTimeRange;
  periodLabel: string;
  branchFilter: SalesBranchFilter;
  branchLabel: string;
  generatedDateIso: string;
  exportedBy: string;
  kpis: {
    totalRevenuePhp: number;
    posBenchmarkRevenuePhp: number;
    liveReservationRevenuePhp: number;
    totalOrdersCount: number;
    averageTicketPhp: number;
    growthLabel: string;
    topCourierName: string;
    topCourierShareLabel: string;
  };
  liveMetrics: {
    activeBookingsCount: number;
    confirmedOrSeatedCount: number;
    pendingCount: number;
    cancelledCount: number;
    totalGuests: number;
    liveRevenuePhp: number;
  };
  categories: CategorySalesRow[];
  couriers: CourierSalesRow[];
  reservationsLedger: ReservationSalesRow[];
}

interface BenchmarkProfile {
  periodLabel: string;
  growthLabel: string;
  totalRevenuePhp: number;
  totalOrders: number;
  categories: Array<{ category: string; pct: number; colorClass: string }>;
  courierTrips: [number, number, number];
}

const BENCHMARK_BY_RANGE: Record<SalesTimeRange, BenchmarkProfile> = {
  today: {
    periodLabel: "Today",
    growthLabel: "+18.4% vs. yesterday",
    totalRevenuePhp: 14850,
    totalOrders: 86,
    categories: [
      { category: "Fried Chicken Meals & Flavors", pct: 36, colorClass: "bg-pak-yellow" },
      { category: "Samgyupsal Dine-In Sets", pct: 28, colorClass: "bg-orange-500" },
      { category: "Chao Fan & Rice Bowls", pct: 17, colorClass: "bg-amber-400" },
      { category: "Sizzling Hot Plates", pct: 11, colorClass: "bg-red-500" },
      { category: "Snacks, Drinks & Soju", pct: 8, colorClass: "bg-emerald-500" },
    ],
    courierTrips: [38, 27, 17],
  },
  "7d": {
    periodLabel: "Last 7 Days",
    growthLabel: "+14.2% vs. previous 7 days",
    totalRevenuePhp: 98420,
    totalOrders: 568,
    categories: [
      { category: "Fried Chicken Meals & Flavors", pct: 35, colorClass: "bg-pak-yellow" },
      { category: "Samgyupsal Dine-In Sets", pct: 29, colorClass: "bg-orange-500" },
      { category: "Chao Fan & Rice Bowls", pct: 17, colorClass: "bg-amber-400" },
      { category: "Sizzling Hot Plates", pct: 11, colorClass: "bg-red-500" },
      { category: "Snacks, Drinks & Soju", pct: 8, colorClass: "bg-emerald-500" },
    ],
    courierTrips: [254, 182, 114],
  },
  "30d": {
    periodLabel: "Last 30 Days",
    growthLabel: "+21.6% vs. previous month",
    totalRevenuePhp: 412680,
    totalOrders: 2390,
    categories: [
      { category: "Fried Chicken Meals & Flavors", pct: 36, colorClass: "bg-pak-yellow" },
      { category: "Samgyupsal Dine-In Sets", pct: 28, colorClass: "bg-orange-500" },
      { category: "Chao Fan & Rice Bowls", pct: 16, colorClass: "bg-amber-400" },
      { category: "Sizzling Hot Plates", pct: 12, colorClass: "bg-red-500" },
      { category: "Snacks, Drinks & Soju", pct: 8, colorClass: "bg-emerald-500" },
    ],
    courierTrips: [1065, 764, 480],
  },
};

const BRANCH_SCALE_FACTOR: Record<SalesBranchFilter, number> = {
  all: 1,
  "san-jose": 0.68,
  sibalom: 0.32,
};

const BRANCH_LABELS: Record<SalesBranchFilter, string> = {
  all: "All Branches (San Jose Main & Sibalom)",
  "san-jose": "San Jose Main Branch",
  sibalom: "Sibalom Branch",
};

const DEFAULT_SAMGYUP_PRICES: Record<SamgyupSetCode, number> = {
  "Set A": 249,
  "Set B": 299,
  "Set C": 499,
};

const DEFAULT_UNLI_PAK_PRICES: Record<UnliPakCode, number> = {
  "Unli Pak A": 239,
  "Unli Pak B": 269,
  "Unli Pak C": 299,
};

const DEFAULT_COURIERS: Array<{ id: string; name: string; tagline: string }> = [
  {
    id: "cartman",
    name: "Mr. Cartman Antique",
    tagline: "Online Rider & Pabili Service in San Jose, Antique",
  },
  {
    id: "sugo",
    name: "SUGO Express",
    tagline: "On-demand food delivery & rider errands in Antique",
  },
  {
    id: "errandpro",
    name: "ErrandPro Antique",
    tagline: "Professional errands, pickup, and food pabili services",
  },
];

function inferSamgyupCode(input?: string): SamgyupSetCode {
  const lower = (input || "").toLowerCase();
  if (lower.includes("set c") || lower.includes("set-c") || lower.includes("vip")) {
    return "Set C";
  }
  if (lower.includes("set a") || lower.includes("set-a")) {
    return "Set A";
  }
  return "Set B";
}

function inferUnliPakCode(input?: string): UnliPakCode {
  const lower = (input || "").toLowerCase();
  if (lower.includes("pak c") || lower.includes("pak-c") || lower.includes("supreme")) {
    return "Unli Pak C";
  }
  if (lower.includes("pak a") || lower.includes("pak-a") || lower.includes("starter")) {
    return "Unli Pak A";
  }
  return "Unli Pak B";
}

/**
 * Extracts a numeric headcount from reservation strings like "4 Persons" or "5-6 Persons".
 */
export function parsePartySizeCount(partySize?: string): number {
  const match = (partySize || "").match(/(\d+)/);
  if (!match) return 2;
  const num = Number(match[1]);
  return Number.isFinite(num) && num >= 1 ? Math.min(num, 50) : 2;
}

/**
 * Computes the estimated Peso value of a reservation from Samgyup/Unli rates or selected dishes.
 */
export function estimateReservationSalesPhp(
  res: TableReservationRecord,
  pricingContext?: {
    menuItems?: MenuItem[];
    samgyupSets?: SamgyupSetDetail[];
    unliPackages?: UnliPakDetail[];
  }
): number {
  if (res.status === "cancelled") {
    return 0;
  }

  const guests = parsePartySizeCount(res.partySize);
  const diningLower = (res.diningType || "").toLowerCase();

  if (diningLower.includes("samgyup") || Boolean(res.samgyupSet)) {
    const code = res.samgyupSet || inferSamgyupCode(res.diningType);
    const customRate = pricingContext?.samgyupSets?.find((s) => s.code === code)?.pricePerHead;
    const rate = customRate ?? DEFAULT_SAMGYUP_PRICES[code] ?? 299;
    return guests * rate;
  }

  if (diningLower.includes("unli") || Boolean(res.unliPackage)) {
    const code = res.unliPackage || inferUnliPakCode(res.diningType);
    const customRate = pricingContext?.unliPackages?.find((u) => u.code === code)?.pricePerHead;
    const rate = customRate ?? DEFAULT_UNLI_PAK_PRICES[code] ?? 269;
    return guests * rate;
  }

  if (res.menuSelection && pricingContext?.menuItems?.length) {
    const selections = res.menuSelection
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const matchedTotal = selections.reduce((sum, label) => {
      const found = pricingContext.menuItems?.find((item) =>
        label.includes(item.name.toLowerCase())
      );
      return sum + (found ? found.price : 0);
    }, 0);
    if (matchedTotal > 0) {
      return matchedTotal;
    }
  }

  return guests * 199;
}

function getTodayLocalIso(dateObj: Date = new Date()): string {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isoDateDaysAgo(baseIso: string, daysAgo: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() - daysAgo);
  return dt.toISOString().slice(0, 10);
}

function isDateWithinSalesRange(
  dateIso: string,
  referenceDateIso: string,
  range: SalesTimeRange
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return false;
  }
  if (range === "today") {
    return dateIso === referenceDateIso;
  }
  const lookbackDays = range === "7d" ? 6 : 29;
  const startIso = isoDateDaysAgo(referenceDateIso, lookbackDays);
  return dateIso >= startIso;
}

/**
 * Compiles Storefront/Courier benchmarks merged with live Firestore reservation revenue.
 */
export function buildSalesSummaryReport(params: {
  timeRange: SalesTimeRange;
  branchFilter?: SalesBranchFilter;
  reservations: TableReservationRecord[];
  menuItems?: MenuItem[];
  deliveryPartners?: DeliveryPartner[];
  samgyupSets?: SamgyupSetDetail[];
  unliPackages?: UnliPakDetail[];
  referenceDateIso?: string;
  exportedBy?: string;
}): SalesSummaryReport {
  const branchFilter: SalesBranchFilter = params.branchFilter ?? "all";
  const referenceDateIso = params.referenceDateIso || getTodayLocalIso();
  const profile = BENCHMARK_BY_RANGE[params.timeRange];
  const scale = BRANCH_SCALE_FACTOR[branchFilter];

  const scopedReservations = params.reservations
    .filter((res) => {
      const branchOk = branchFilter === "all" || res.branchId === branchFilter;
      return branchOk && isDateWithinSalesRange(res.date, referenceDateIso, params.timeRange);
    })
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  let activeBookingsCount = 0;
  let confirmedOrSeatedCount = 0;
  let pendingCount = 0;
  let cancelledCount = 0;
  let totalGuests = 0;
  let liveRevenuePhp = 0;
  let liveSamgyupAddon = 0;
  let liveChickenAddon = 0;

  const reservationsLedger: ReservationSalesRow[] = scopedReservations.map((res) => {
    const guestCount = parsePartySizeCount(res.partySize);
    const estRevenue = estimateReservationSalesPhp(res, {
      menuItems: params.menuItems,
      samgyupSets: params.samgyupSets,
      unliPackages: params.unliPackages,
    });
    const diningLower = (res.diningType || "").toLowerCase();

    if (res.status === "cancelled") {
      cancelledCount += 1;
    } else {
      activeBookingsCount += 1;
      totalGuests += guestCount;
      liveRevenuePhp += estRevenue;
      if (res.status === "confirmed" || res.status === "seated") {
        confirmedOrSeatedCount += 1;
      } else {
        pendingCount += 1;
      }
      if (diningLower.includes("samgyup") || Boolean(res.samgyupSet)) {
        liveSamgyupAddon += estRevenue;
      } else {
        liveChickenAddon += estRevenue;
      }
    }

    return {
      referenceCode: res.referenceCode,
      date: res.date,
      time: res.time,
      branchName: res.branchName,
      tableLabel: res.tableLabel || "Unassigned",
      fullName: res.fullName,
      phone: res.phone,
      diningType: res.diningType,
      guestCount,
      estimatedRevenuePhp: estRevenue,
      status: res.status,
      menuSelection: res.menuSelection || "-",
      notes: res.notes || "-",
    };
  });

  const posBenchmarkRevenuePhp = Math.round(profile.totalRevenuePhp * scale);
  const baseOrders = Math.max(1, Math.round(profile.totalOrders * scale));
  const totalRevenuePhp = posBenchmarkRevenuePhp + liveRevenuePhp;
  const totalOrdersCount = baseOrders + activeBookingsCount;
  const averageTicketPhp =
    totalOrdersCount > 0
      ? Number((totalRevenuePhp / totalOrdersCount).toFixed(2))
      : 0;

  const categories: CategorySalesRow[] = profile.categories.map((cat) => {
    const baseRev = Math.round((posBenchmarkRevenuePhp * cat.pct) / 100);
    const addedLive = cat.category.includes("Samgyupsal")
      ? liveSamgyupAddon
      : cat.category.includes("Fried Chicken")
      ? liveChickenAddon
      : 0;
    const revenuePhp = baseRev + addedLive;
    const orders = Math.max(
      1,
      Math.round((baseOrders * cat.pct) / 100) +
        (addedLive > 0 ? Math.max(1, Math.round(addedLive / 400)) : 0)
    );
    const sharePercent =
      totalRevenuePhp > 0 ? Number(((revenuePhp / totalRevenuePhp) * 100).toFixed(1)) : cat.pct;

    return {
      category: cat.category,
      orders,
      revenuePhp,
      sharePercent,
      colorClass: cat.colorClass,
    };
  });

  const partnerSource = params.deliveryPartners?.length
    ? params.deliveryPartners
    : DEFAULT_COURIERS;
  const rawTrips = profile.courierTrips.map((t) => Math.max(1, Math.round(t * scale)));
  const totalCourierTrips = rawTrips.reduce((s, n) => s + n, 0);

  const couriers: CourierSalesRow[] = partnerSource.map((partner, idx) => {
    const trips = rawTrips[idx] ?? 0;
    const sharePercent =
      totalCourierTrips > 0 ? Math.round((trips / totalCourierTrips) * 100) : 0;
    return {
      id: partner.id,
      name: partner.name,
      tagline: partner.tagline,
      trips,
      sharePercent,
      avgMinutes: idx === 0 ? 24 : idx === 1 ? 22 : 26,
      status: idx === 2 ? "Busy" : "Active",
    };
  });

  const topCourier = couriers[0];

  return {
    timeRange: params.timeRange,
    periodLabel: profile.periodLabel,
    branchFilter,
    branchLabel: BRANCH_LABELS[branchFilter],
    generatedDateIso: referenceDateIso,
    exportedBy: (params.exportedBy || "Owner / Admin").trim(),
    kpis: {
      totalRevenuePhp,
      posBenchmarkRevenuePhp,
      liveReservationRevenuePhp: liveRevenuePhp,
      totalOrdersCount,
      averageTicketPhp,
      growthLabel: profile.growthLabel,
      topCourierName: topCourier ? topCourier.name.replace(" Antique", "") : "Mr. Cartman",
      topCourierShareLabel: topCourier
        ? `${topCourier.sharePercent}% share (${topCourier.trips} dispatches)`
        : "46% share",
    },
    liveMetrics: {
      activeBookingsCount,
      confirmedOrSeatedCount,
      pendingCount,
      cancelledCount,
      totalGuests,
      liveRevenuePhp,
    },
    categories,
    couriers,
    reservationsLedger,
  };
}

/**
 * Builds the 4 formatted worksheets consumed by buildXlsxWorkbookBytes.
 */
export function buildSalesSummaryWorkbookSheets(
  report: SalesSummaryReport
): XlsxWorksheetSpec[] {
  const categoryEndRow = 3 + report.categories.length;
  const courierEndRow = 3 + report.couriers.length;
  const ledgerEndRow = 3 + report.reservationsLedger.length;

  const ledgerDataRows: XlsxCellInput[][] =
    report.reservationsLedger.length > 0
      ? [
          ...report.reservationsLedger.map((r): XlsxCellInput[] => [
            { value: r.referenceCode },
            { value: r.date },
            { value: r.time },
            { value: r.branchName },
            { value: r.tableLabel },
            { value: r.fullName },
            { value: r.phone },
            { value: r.diningType },
            { value: r.guestCount, format: "number" },
            { value: r.estimatedRevenuePhp, format: "currency" },
            { value: r.status.toUpperCase() },
            { value: r.menuSelection },
            { value: r.notes },
          ]),
          [
            { value: "TOTAL ACTIVE RESERVATION VALUE", style: "total" },
            { value: "", style: "total" },
            { value: "", style: "total" },
            { value: "", style: "total" },
            { value: "", style: "total" },
            { value: "", style: "total" },
            { value: "", style: "total" },
            { value: "", style: "total" },
            {
              formula: `SUM(I3:I${ledgerEndRow - 1})`,
              result: report.reservationsLedger.reduce((s, r) => s + r.guestCount, 0),
              style: "total",
              format: "number",
            },
            {
              formula: `SUM(J3:J${ledgerEndRow - 1})`,
              result: report.liveMetrics.liveRevenuePhp,
              style: "total",
              format: "currency",
            },
            { value: "", style: "total" },
            { value: "", style: "total" },
            { value: "", style: "total" },
          ],
        ]
      : [
          [
            { value: "No reservations recorded in this date window." },
            { value: "" },
            { value: "" },
            { value: "" },
            { value: "" },
            { value: "" },
            { value: "" },
            { value: "" },
            { value: 0, format: "number" },
            { value: 0, format: "currency" },
            { value: "-" },
            { value: "-" },
            { value: "-" },
          ],
        ];

  return [
    {
      name: "Executive Summary",
      rows: [
        [
          { value: "Pak na Pak Restaurant — Sales & Operations Summary", style: "title" },
          { value: "", style: "title" },
        ],
        [{ value: "Prepared For", style: "section" }, { value: report.branchLabel }],
        [
          { value: "Reporting Window", style: "section" },
          { value: `${report.periodLabel} (${report.generatedDateIso})` },
        ],
        [{ value: "Exported By", style: "section" }, { value: report.exportedBy }],
        [{ value: "", style: "default" }, { value: "", style: "default" }],
        [
          { value: "Sales & Performance KPI", style: "header" },
          { value: "Value", style: "header" },
        ],
        [
          { value: "Combined Estimated Sales Revenue (PHP)" },
          { value: report.kpis.totalRevenuePhp, format: "currency" },
        ],
        [
          { value: "POS & Courier Benchmark Revenue (PHP)" },
          { value: report.kpis.posBenchmarkRevenuePhp, format: "currency" },
        ],
        [
          { value: "Live Firestore Reservations Revenue (PHP)" },
          { value: report.kpis.liveReservationRevenuePhp, format: "currency" },
        ],
        [
          { value: "Total Orders & Active Bookings" },
          { value: report.kpis.totalOrdersCount, format: "number" },
        ],
        [
          { value: "Average Ticket Size (PHP)" },
          { value: report.kpis.averageTicketPhp, format: "currency" },
        ],
        [
          { value: "Confirmed & Seated Bookings" },
          { value: report.liveMetrics.confirmedOrSeatedCount, format: "number" },
        ],
        [
          { value: "Pending Bookings" },
          { value: report.liveMetrics.pendingCount, format: "number" },
        ],
        [
          { value: "Total Reserved Guests" },
          { value: report.liveMetrics.totalGuests, format: "number" },
        ],
        [
          { value: "Top Courier Partner" },
          { value: `${report.kpis.topCourierName} — ${report.kpis.topCourierShareLabel}` },
        ],
        [{ value: "Trend Note" }, { value: report.kpis.growthLabel }],
      ],
    },
    {
      name: "Category Sales",
      rows: [
        [
          { value: `Category Sales Breakdown — ${report.periodLabel}`, style: "title" },
          { value: "", style: "title" },
          { value: "", style: "title" },
          { value: "", style: "title" },
        ],
        [
          { value: "Menu Category", style: "header" },
          { value: "Estimated Orders", style: "header" },
          { value: "Revenue (PHP)", style: "header" },
          { value: "Sales Share (%)", style: "header" },
        ],
        ...report.categories.map((cat) => [
          { value: cat.category },
          { value: cat.orders, format: "number" as const },
          { value: cat.revenuePhp, format: "currency" as const },
          { value: cat.sharePercent, format: "percent" as const },
        ]),
        [
          { value: "TOTAL CATEGORY SALES", style: "total" },
          {
            formula: `SUM(B3:B${categoryEndRow - 1})`,
            result: report.categories.reduce((s, c) => s + c.orders, 0),
            style: "total",
            format: "number",
          },
          {
            formula: `SUM(C3:C${categoryEndRow - 1})`,
            result: report.categories.reduce((s, c) => s + c.revenuePhp, 0),
            style: "total",
            format: "currency",
          },
          { value: 100, style: "total", format: "percent" },
        ],
      ],
    },
    {
      name: "Delivery & Couriers",
      rows: [
        [
          { value: `Antique Delivery Fleet — ${report.periodLabel}`, style: "title" },
          { value: "", style: "title" },
          { value: "", style: "title" },
          { value: "", style: "title" },
          { value: "", style: "title" },
        ],
        [
          { value: "Courier Partner", style: "header" },
          { value: "Trips Dispatched", style: "header" },
          { value: "Share (%)", style: "header" },
          { value: "Avg Delivery (mins)", style: "header" },
          { value: "Status", style: "header" },
        ],
        ...report.couriers.map((c) => [
          { value: c.name },
          { value: c.trips, format: "number" as const },
          { value: c.sharePercent, format: "percent" as const },
          { value: c.avgMinutes, format: "number" as const },
          { value: c.status },
        ]),
        [
          { value: "TOTAL COURIER TRIPS", style: "total" },
          {
            formula: `SUM(B3:B${courierEndRow - 1})`,
            result: report.couriers.reduce((s, c) => s + c.trips, 0),
            style: "total",
            format: "number",
          },
          { value: 100, style: "total", format: "percent" },
          { value: "", style: "total" },
          { value: "", style: "total" },
        ],
      ],
    },
    {
      name: "Reservations Ledger",
      rows: [
        [
          {
            value: `Live Firestore Table Reservations (${report.reservationsLedger.length})`,
            style: "title",
          },
          ...Array.from({ length: 12 }, () => ({ value: "", style: "title" as const })),
        ],
        [
          { value: "Reference", style: "header" },
          { value: "Date", style: "header" },
          { value: "Time", style: "header" },
          { value: "Branch", style: "header" },
          { value: "Table", style: "header" },
          { value: "Customer Name", style: "header" },
          { value: "Phone", style: "header" },
          { value: "Dining Package", style: "header" },
          { value: "Guests", style: "header" },
          { value: "Est. Revenue (PHP)", style: "header" },
          { value: "Status", style: "header" },
          { value: "Menu Pre-Selection", style: "header" },
          { value: "Notes", style: "header" },
        ],
        ...ledgerDataRows,
      ],
    },
  ];
}

/**
 * Returns flat CSV rows for buildSanitizedCsv(rows).
 */
export function buildSalesSummaryCsvRows(
  report: SalesSummaryReport
): Array<Array<string | number>> {
  const rows: Array<Array<string | number>> = [
    ["Pak na Pak Restaurant - Sales Summary"],
    ["Branch", report.branchLabel],
    ["Period", `${report.periodLabel} (${report.generatedDateIso})`],
    ["Exported By", report.exportedBy],
    [],
    ["Executive KPIs", "Value"],
    ["Combined Estimated Sales (PHP)", report.kpis.totalRevenuePhp],
    ["POS & Courier Benchmark Sales (PHP)", report.kpis.posBenchmarkRevenuePhp],
    ["Live Reservations Sales (PHP)", report.kpis.liveReservationRevenuePhp],
    ["Total Orders & Bookings", report.kpis.totalOrdersCount],
    ["Average Ticket (PHP)", report.kpis.averageTicketPhp],
    ["Top Courier", `${report.kpis.topCourierName} (${report.kpis.topCourierShareLabel})`],
    [],
    ["Category", "Orders", "Revenue (PHP)", "Share (%)"],
    ...report.categories.map((cat) => [
      cat.category,
      cat.orders,
      cat.revenuePhp,
      cat.sharePercent,
    ]),
    [],
    [
      "Reference",
      "Date",
      "Time",
      "Branch",
      "Table",
      "Customer",
      "Phone",
      "Dining Type",
      "Guests",
      "Est. Revenue (PHP)",
      "Status",
      "Menu Pre-Selection",
      "Notes",
    ],
    ...report.reservationsLedger.map((r) => [
      r.referenceCode,
      r.date,
      r.time,
      r.branchName,
      r.tableLabel,
      r.fullName,
      r.phone,
      r.diningType,
      r.guestCount,
      r.estimatedRevenuePhp,
      r.status,
      r.menuSelection,
      r.notes,
    ]),
  ];
  return rows;
}
