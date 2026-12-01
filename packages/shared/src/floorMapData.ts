import type {
  BranchTableConfigRecord,
  BranchTableDefinition,
  ResolvedFloorTable,
  TableSlotLockRecord,
  TableUnavailableReason,
  WalkInTableStatus,
} from "./types";

export const RESERVATION_TIME_SLOTS: string[] = [
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM (Lunch Rush)",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM (Early Dinner)",
  "05:30 PM",
  "06:00 PM (Dinner Rush)",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
  "08:00 PM",
  "08:30 PM (Last Seating)",
];

export const SAN_JOSE_CASHIER_LANDMARK = {
  label: "CASHIER",
  xPercent: 66,
  yPercent: 5.5,
  wPercent: 28,
  hPercent: 8.5,
} as const;

export const SAN_JOSE_TABLES: BranchTableDefinition[] = [
  // Left & Center Wing: 9 Square Tables (default up to 4 seats)
  {
    id: "table-1",
    number: 1,
    label: "Table 1",
    shortLabel: "T1",
    branchId: "san-jose",
    zone: "Main Dining Wing",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 2.5,
    yPercent: 18,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-2",
    number: 2,
    label: "Table 2",
    shortLabel: "T2",
    branchId: "san-jose",
    zone: "Main Dining Wing",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 17.5,
    yPercent: 18,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-3",
    number: 3,
    label: "Table 3",
    shortLabel: "T3",
    branchId: "san-jose",
    zone: "Center Aisle",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 38.5,
    yPercent: 23,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-4",
    number: 4,
    label: "Table 4",
    shortLabel: "T4",
    branchId: "san-jose",
    zone: "Main Dining Wing",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 2.5,
    yPercent: 37,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-5",
    number: 5,
    label: "Table 5",
    shortLabel: "T5",
    branchId: "san-jose",
    zone: "Center Aisle",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 38.5,
    yPercent: 48,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-6",
    number: 6,
    label: "Table 6",
    shortLabel: "T6",
    branchId: "san-jose",
    zone: "Main Dining Wing",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 2.5,
    yPercent: 59,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-7",
    number: 7,
    label: "Table 7",
    shortLabel: "T7",
    branchId: "san-jose",
    zone: "Main Dining Wing",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 2.5,
    yPercent: 78,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-8",
    number: 8,
    label: "Table 8",
    shortLabel: "T8",
    branchId: "san-jose",
    zone: "Main Dining Wing",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 17.5,
    yPercent: 78,
    wPercent: 11,
    hPercent: 14,
  },
  {
    id: "table-9",
    number: 9,
    label: "Table 9",
    shortLabel: "T9",
    branchId: "san-jose",
    zone: "Center Aisle",
    shape: "square",
    defaultMaxSeats: 4,
    xPercent: 38.5,
    yPercent: 73,
    wPercent: 11,
    hPercent: 14,
  },
  // Right Cashier Wing: 9 Vertical Long Tables (default up to 6 seats)
  {
    id: "table-10",
    number: 10,
    label: "Table 10",
    shortLabel: "T10",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 64,
    yPercent: 18,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-11",
    number: 11,
    label: "Table 11",
    shortLabel: "T11",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 75.5,
    yPercent: 18,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-12",
    number: 12,
    label: "Table 12",
    shortLabel: "T12",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 87,
    yPercent: 18,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-13",
    number: 13,
    label: "Table 13",
    shortLabel: "T13",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 64,
    yPercent: 43.5,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-14",
    number: 14,
    label: "Table 14",
    shortLabel: "T14",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 75.5,
    yPercent: 43.5,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-15",
    number: 15,
    label: "Table 15",
    shortLabel: "T15",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 87,
    yPercent: 43.5,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-16",
    number: 16,
    label: "Table 16",
    shortLabel: "T16",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 64,
    yPercent: 69,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-17",
    number: 17,
    label: "Table 17",
    shortLabel: "T17",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 75.5,
    yPercent: 69,
    wPercent: 8.5,
    hPercent: 22,
  },
  {
    id: "table-18",
    number: 18,
    label: "Table 18",
    shortLabel: "T18",
    branchId: "san-jose",
    zone: "Cashier Wing",
    shape: "vertical",
    defaultMaxSeats: 6,
    xPercent: 87,
    yPercent: 69,
    wPercent: 8.5,
    hPercent: 22,
  },
];

const SAN_JOSE_TABLE_BY_ID = new Map(SAN_JOSE_TABLES.map((t) => [t.id, t]));

/**
 * Returns a local YYYY-MM-DD date string suitable for Philippine branch booking comparisons.
 */
export function getLocalIsoDate(dateObj: Date = new Date()): string {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Normalizes both "06:00 PM (Dinner Rush)" and "18:00" into canonical 24h "HH:MM" strings.
 */
export function normalizeTimeSlotKey(rawTime: string): string {
  const clean = rawTime.trim();
  const match12h = clean.match(/\b(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)\b/i);
  if (match12h) {
    let hour = Number(match12h[1]);
    const minute = match12h[2];
    const period = match12h[3].toUpperCase();
    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${minute}`;
  }

  const match24h = clean.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (match24h) {
    return `${String(Number(match24h[1])).padStart(2, "0")}:${match24h[2]}`;
  }

  return "18:00";
}

export function parseTimeKeyToMinutes(timeKey: string): number {
  const match = timeKey.match(/^(\d{2}):(\d{2})$/);
  if (!match) return 18 * 60;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function buildBranchTableKey(branchId: "san-jose" | "sibalom", tableId: string): string {
  return `${branchId}__${tableId}`;
}

export function buildTableSlotLockId(
  branchId: "san-jose" | "sibalom",
  date: string,
  time: string,
  tableId: string
): string {
  const timeSlug = normalizeTimeSlotKey(time).replace(":", "-");
  return `${branchId}__${date}__${timeSlug}__${tableId}`;
}

export function getSanJoseTableDefinition(tableId?: string): BranchTableDefinition | undefined {
  if (!tableId) return undefined;
  return SAN_JOSE_TABLE_BY_ID.get(tableId);
}

/**
 * Computes real-time per-table availability from Firestore walk-in config overrides,
 * confirmed/seated reservation slot locks within 90 minutes, and guest party size.
 */
export function computeBranchTablesAvailability(params: {
  branchId: "san-jose" | "sibalom";
  date: string;
  time: string;
  guestCount: number;
  todayDate?: string;
  tableConfigs: BranchTableConfigRecord[];
  slotLocks: TableSlotLockRecord[];
}): {
  hasFloorMap: boolean;
  isLargeParty: boolean;
  maxSingleTableSeats: number;
  tables: ResolvedFloorTable[];
} {
  if (params.branchId !== "san-jose") {
    return {
      hasFloorMap: false,
      isLargeParty: false,
      maxSingleTableSeats: 0,
      tables: [],
    };
  }

  const isSelectedDateTodayOrBlank =
    !params.date || !params.todayDate || params.date <= params.todayDate;
  const selectedTimeKey = normalizeTimeSlotKey(params.time || "18:00");
  const selectedMinutes = parseTimeKeyToMinutes(selectedTimeKey);

  const configByTableId = new Map<string, BranchTableConfigRecord>();
  for (const cfg of params.tableConfigs) {
    if (cfg.branchId === params.branchId) {
      configByTableId.set(cfg.tableId, cfg);
    }
  }

  const baseTables = SAN_JOSE_TABLES.map((def) => {
    const cfg = configByTableId.get(def.id);
    const maxSeats =
      cfg && Number.isInteger(cfg.maxSeats) && cfg.maxSeats >= 1 && cfg.maxSeats <= 24
        ? cfg.maxSeats
        : def.defaultMaxSeats;
    const walkInStatus: WalkInTableStatus =
      cfg?.walkInStatus === "occupied" ? "occupied" : "available";
    return { def, maxSeats, walkInStatus };
  });

  const maxSingleTableSeats = baseTables.reduce(
    (max, item) => Math.max(max, item.maxSeats),
    0
  );
  const safeGuestCount = Number.isFinite(params.guestCount) && params.guestCount > 0 ? params.guestCount : 1;
  const isLargeParty = safeGuestCount > maxSingleTableSeats;

  const tables: ResolvedFloorTable[] = baseTables.map(({ def, maxSeats, walkInStatus }) => {
    const walkInOccupiedNow = walkInStatus === "occupied";
    const matchingLock = params.slotLocks.find((lock) => {
      if (lock.branchId !== params.branchId || lock.tableId !== def.id) return false;
      if (params.date && lock.date !== params.date) return false;
      if (lock.status !== "confirmed" && lock.status !== "seated") return false;
      const lockMinutes = parseTimeKeyToMinutes(lock.timeKey);
      return Math.abs(lockMinutes - selectedMinutes) < 90;
    });

    const isLockedByReservation = Boolean(matchingLock);
    const tooSmallForGroup = !isLargeParty && maxSeats < safeGuestCount;

    let unavailableReason: TableUnavailableReason | undefined;
    if (isSelectedDateTodayOrBlank && walkInOccupiedNow) {
      unavailableReason = "occupied_now";
    } else if (isLockedByReservation) {
      unavailableReason = "reserved_slot";
    } else if (tooSmallForGroup) {
      unavailableReason = "too_small";
    }

    return {
      ...def,
      maxSeats,
      walkInStatus,
      walkInOccupiedNow,
      isLockedByReservation,
      activeLockStatus: matchingLock?.status,
      activeLockReservationId: matchingLock?.reservationId,
      isAvailable: !unavailableReason,
      unavailableReason,
    };
  });

  return {
    hasFloorMap: true,
    isLargeParty,
    maxSingleTableSeats,
    tables,
  };
}
