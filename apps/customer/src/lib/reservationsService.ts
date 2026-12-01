"use client";

import { addDoc, collection } from "firebase/firestore";
import type {
  AuthUserProfile,
  SamgyupSetCode,
  TableReservationRecord,
  UnliPakCode,
} from "@pak-na-pak/shared";
import {
  buildNewReservationPayload,
  generateReservationRefCode,
  validateReservationInput,
} from "@pak-na-pak/shared";
import { getFirebaseClient } from "@/lib/firebase";

export const RESERVATIONS_STORAGE_KEY = "pak_reservations_v1";

export interface SubmitCustomerReservationParams {
  user: AuthUserProfile;
  branchId: "san-jose" | "sibalom";
  branchName: string;
  fullName: string;
  phone: string;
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
}

export async function submitCustomerReservation(
  params: SubmitCustomerReservationParams
): Promise<{
  ok: boolean;
  error?: string;
  record?: TableReservationRecord;
}> {
  const validation = validateReservationInput({
    fullName: params.fullName,
    phone: params.phone,
    email: params.user.email,
    partySize: params.partySize,
    date: params.date,
    time: params.time,
    diningType: params.diningType,
    samgyupSet: params.samgyupSet,
    unliPackage: params.unliPackage,
    tableId: params.tableId,
    tableLabel: params.tableLabel,
    menuSelection: params.menuSelection,
    notes: params.notes,
  });

  if (!validation.ok || !validation.sanitized) {
    return {
      ok: false,
      error: validation.error || "Please review your booking details.",
    };
  }

  const services = getFirebaseClient();
  if (!services) {
    return {
      ok: false,
      error: "Live reservation service is not configured yet.",
    };
  }

  const refCode = generateReservationRefCode();
  const payload = buildNewReservationPayload({
    referenceCode: refCode,
    branchId: params.branchId,
    branchName: params.branchName,
    fullName: validation.sanitized.fullName,
    phone: validation.sanitized.phone,
    email: validation.sanitized.email,
    partySize: validation.sanitized.partySize,
    date: validation.sanitized.date,
    time: validation.sanitized.time,
    diningType: validation.sanitized.diningType,
    samgyupSet: params.samgyupSet,
    unliPackage: params.unliPackage,
    tableId: validation.sanitized.tableId,
    tableLabel: validation.sanitized.tableLabel,
    menuSelection: validation.sanitized.menuSelection,
    notes: validation.sanitized.notes,
    userId: params.user.uid,
    authProvider: params.user.authProvider,
    emailVerified: params.user.emailVerified,
    photoURL: params.user.photoURL,
  });

  const docRef = await addDoc(collection(services.db, "reservations"), payload);
  const fullRecord: TableReservationRecord = {
    id: docRef.id,
    ...payload,
  };

  try {
    const existingRaw = localStorage.getItem(RESERVATIONS_STORAGE_KEY);
    const existing: TableReservationRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
    localStorage.setItem(
      RESERVATIONS_STORAGE_KEY,
      JSON.stringify([fullRecord, ...existing].slice(0, 20))
    );
  } catch {
    // Non-blocking browser cache update
  }

  return { ok: true, record: fullRecord };
}
