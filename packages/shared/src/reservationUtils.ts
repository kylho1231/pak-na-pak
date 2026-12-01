import type {
  ReservationAuthProvider,
  SamgyupSetCode,
  TableReservationRecord,
  UnliPakCode,
} from "./types";

export interface ReservationValidationInput {
  fullName: string;
  phone: string;
  email: string;
  partySize: string;
  date: string;
  time: string;
  diningType: string;
  samgyupSet?: string;
  unliPackage?: string;
  tableId?: string;
  tableLabel?: string;
  menuSelection?: string;
  notes?: string;
}

export interface ReservationValidationResult {
  ok: boolean;
  error?: string;
  sanitized?: {
    fullName: string;
    phone: string;
    email: string;
    partySize: string;
    date: string;
    time: string;
    diningType: string;
    tableId?: string;
    tableLabel?: string;
    menuSelection?: string;
    notes?: string;
  };
}

/**
 * Generates a unique branch booking reference code, e.g. PAK-2026-4812.
 */
export function generateReservationRefCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `PAK-${year}-${suffix}`;
}

/**
 * Normalizes Philippine mobile / landline contact strings for storage.
 */
export function sanitizeReservationPhone(phone: string): string {
  return phone.trim().replace(/\s+/g, " ");
}

/**
 * Validates reservation inputs at client and persistence boundaries.
 */
export function validateReservationInput(
  input: ReservationValidationInput
): ReservationValidationResult {
  const fullName = input.fullName.trim();
  if (fullName.length < 2 || fullName.length > 120) {
    return {
      ok: false,
      error: "Please enter your full name (2 to 120 characters).",
    };
  }

  const phone = sanitizeReservationPhone(input.phone);
  const digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length < 7 || phone.length > 30) {
    return {
      ok: false,
      error: "Please enter a valid active mobile number (e.g. 0917-xxx-xxxx).",
    };
  }

  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
    return {
      ok: false,
      error: "A valid signed-in email address is required to reserve a table.",
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return {
      ok: false,
      error: "Please choose your preferred reservation date.",
    };
  }

  const time = input.time.trim();
  if (time.length < 2 || time.length > 40) {
    return {
      ok: false,
      error: "Please choose your preferred dining time.",
    };
  }

  const guestCountInput = input.partySize.trim();
  const guestCount = Number(guestCountInput);
  if (!/^[1-9]\d*$/.test(guestCountInput) || !Number.isSafeInteger(guestCount)) {
    return {
      ok: false,
      error: "Please enter the exact number of guests as a whole number greater than zero.",
    };
  }
  const partySize = `${guestCount} ${guestCount === 1 ? "Person" : "Persons"}`;

  const diningType = input.diningType.trim();
  if (diningType.length < 2 || diningType.length > 120) {
    return {
      ok: false,
      error: "Please select your dining preference.",
    };
  }

  const tableId = input.tableId?.trim() || undefined;
  if (tableId && (tableId.length < 2 || tableId.length > 30)) {
    return {
      ok: false,
      error: "Invalid table identifier.",
    };
  }

  const tableLabel = input.tableLabel?.trim() || undefined;
  if (tableLabel && (tableLabel.length < 2 || tableLabel.length > 40)) {
    return {
      ok: false,
      error: "Invalid table label.",
    };
  }

  const menuSelection = input.menuSelection?.trim() || undefined;
  if (menuSelection && menuSelection.length > 400) {
    return {
      ok: false,
      error: "Menu pre-selection must be 400 characters or fewer.",
    };
  }

  const notes = input.notes?.trim();
  if (notes && notes.length > 500) {
    return {
      ok: false,
      error: "Special requests must be 500 characters or fewer.",
    };
  }

  return {
    ok: true,
    sanitized: {
      fullName,
      phone,
      email,
      partySize,
      date: input.date,
      time,
      diningType,
      ...(tableId ? { tableId } : {}),
      ...(tableLabel ? { tableLabel } : {}),
      ...(menuSelection ? { menuSelection } : {}),
      ...(notes ? { notes } : {}),
    },
  };
}

/**
 * Formats a Messenger booking confirmation message tied to the verified customer account.
 */
export function buildReservationMessengerText(params: {
  referenceCode: string;
  branchName: string;
  fullName: string;
  phone: string;
  email: string;
  authProvider: ReservationAuthProvider;
  partySize: string;
  date: string;
  time: string;
  diningLabel: string;
  tableLabel?: string;
  menuSelection?: string;
  notes?: string;
}): string {
  const providerLabel =
    params.authProvider === "google" ? "Google Account" : "Registered Email Account";

  return [
    `🍽️ *TABLE RESERVATION REQUEST (${params.referenceCode})*`,
    `--------------------------------`,
    `📍 *Branch:* ${params.branchName}`,
    params.tableLabel ? `🪑 *Preferred Table:* ${params.tableLabel}` : "",
    `👤 *Name:* ${params.fullName}`,
    `📞 *Contact:* ${params.phone}`,
    `📧 *Verified Account:* ${params.email} (${providerLabel})`,
    `👥 *Party Size:* ${params.partySize}`,
    `📅 *Date & Time:* ${params.date} at ${params.time}`,
    `🥘 *Dining Type:* ${params.diningLabel}`,
    params.menuSelection ? `🍗 *Menu Selection:* ${params.menuSelection}` : "",
    params.notes ? `📝 *Notes:* ${params.notes}` : "",
    `--------------------------------`,
    `Booked via signed-in customer account on Pak na Pak Website.`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Builds the canonical Firestore & local-state payload for a newly submitted reservation.
 */
export function buildNewReservationPayload(params: {
  referenceCode: string;
  branchId: "san-jose" | "sibalom";
  branchName: string;
  fullName: string;
  phone: string;
  email: string;
  partySize: string;
  date: string;
  time: string;
  diningType: string;
  samgyupSet?: SamgyupSetCode;
  unliPackage?: UnliPakCode;
  tableId?: string;
  tableLabel?: string;
  menuSelection?: string;
  notes?: string;
  userId: string;
  authProvider: ReservationAuthProvider;
  emailVerified: boolean;
  photoURL?: string;
}): Omit<TableReservationRecord, "id"> {
  const nowIso = new Date().toISOString();
  return {
    referenceCode: params.referenceCode,
    branchId: params.branchId,
    branchName: params.branchName,
    fullName: params.fullName,
    phone: params.phone,
    email: params.email,
    partySize: params.partySize,
    date: params.date,
    time: params.time,
    diningType: params.diningType,
    ...(params.samgyupSet ? { samgyupSet: params.samgyupSet } : {}),
    ...(params.unliPackage ? { unliPackage: params.unliPackage } : {}),
    ...(params.tableId ? { tableId: params.tableId } : {}),
    ...(params.tableLabel ? { tableLabel: params.tableLabel } : {}),
    ...(params.menuSelection ? { menuSelection: params.menuSelection } : {}),
    ...(params.notes ? { notes: params.notes } : {}),
    userId: params.userId,
    authProvider: params.authProvider,
    emailVerified: params.emailVerified,
    ...(params.photoURL && /^https?:\/\//i.test(params.photoURL)
      ? { photoURL: params.photoURL }
      : {}),
    status: "pending",
    createdAt: nowIso,
  };
}

/**
 * Parses comma-separated allowlisted owner/staff emails from configuration.
 */
export function parseAllowedAdminEmails(rawList?: string): Set<string> {
  if (!rawList) return new Set();
  return new Set(
    rawList
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );
}
