"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import {
  computeBranchTablesAvailability,
  getLocalIsoDate,
  type BranchTableConfigRecord,
  type ResolvedFloorTable,
  type TableReservationRecord,
  type TableSlotLockRecord,
} from "@pak-na-pak/shared";
import { getFirebaseClient } from "@/lib/firebase";

export interface UseSanJoseFloorMapResult {
  hasFloorMap: boolean;
  loading: boolean;
  isLargeParty: boolean;
  maxSingleTableSeats: number;
  tables: ResolvedFloorTable[];
  availableCount: number;
  unavailableCount: number;
}

/**
 * Subscribes to non-PII branch table configs (`branchTables`) and confirmed/seated
 * time-slot holds (`tableSlotLocks`) in Firestore to resolve real-time availability.
 */
export function useSanJoseFloorMapState(params: {
  branchId: "san-jose" | "sibalom";
  date: string;
  time: string;
  guestCount: number;
}): UseSanJoseFloorMapResult {
  const [tableConfigs, setTableConfigs] = useState<BranchTableConfigRecord[]>([]);
  const [slotLocks, setSlotLocks] = useState<TableSlotLockRecord[]>([]);
  const [configsReady, setConfigsReady] = useState(false);
  const [locksReady, setLocksReady] = useState(false);
  const [todayDate, setTodayDate] = useState<string>("");

  useEffect(() => {
    setTodayDate(getLocalIsoDate());
  }, []);

  const effectiveDate = params.date || todayDate;

  useEffect(() => {
    if (params.branchId !== "san-jose") {
      setTableConfigs([]);
      setConfigsReady(true);
      return;
    }

    const services = getFirebaseClient();
    if (!services) {
      setTableConfigs([]);
      setConfigsReady(true);
      return;
    }

    setConfigsReady(false);
    const tablesQuery = query(
      collection(services.db, "branchTables"),
      where("branchId", "==", "san-jose")
    );

    const unsubscribe = onSnapshot(
      tablesQuery,
      (snapshot) => {
        const items: BranchTableConfigRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (typeof data.tableId === "string") {
            items.push({
              key: docSnap.id,
              branchId: data.branchId === "sibalom" ? "sibalom" : "san-jose",
              tableId: data.tableId,
              walkInStatus: data.walkInStatus === "occupied" ? "occupied" : "available",
              maxSeats:
                typeof data.maxSeats === "number" && Number.isInteger(data.maxSeats)
                  ? data.maxSeats
                  : 4,
              updatedAt: String(data.updatedAt || ""),
              updatedBy: typeof data.updatedBy === "string" ? data.updatedBy : undefined,
            });
          }
        });
        setTableConfigs(items);
        setConfigsReady(true);
      },
      () => {
        setConfigsReady(true);
      }
    );

    return () => unsubscribe();
  }, [params.branchId]);

  useEffect(() => {
    if (params.branchId !== "san-jose") {
      setSlotLocks([]);
      setLocksReady(true);
      return;
    }
    if (!effectiveDate) {
      return;
    }

    const services = getFirebaseClient();
    if (!services) {
      setSlotLocks([]);
      setLocksReady(true);
      return;
    }

    setLocksReady(false);
    const locksQuery = query(
      collection(services.db, "tableSlotLocks"),
      where("date", "==", effectiveDate)
    );

    const unsubscribe = onSnapshot(
      locksQuery,
      (snapshot) => {
        const items: TableSlotLockRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (
            data.branchId === "san-jose" &&
            typeof data.tableId === "string" &&
            typeof data.timeKey === "string" &&
            (data.status === "confirmed" || data.status === "seated")
          ) {
            items.push({
              id: docSnap.id,
              branchId: "san-jose",
              date: String(data.date || effectiveDate),
              timeKey: data.timeKey,
              tableId: data.tableId,
              tableLabel: String(data.tableLabel || data.tableId),
              reservationId: String(data.reservationId || ""),
              status: data.status,
              updatedAt: String(data.updatedAt || ""),
            });
          }
        });
        setSlotLocks(items);
        setLocksReady(true);
      },
      () => {
        setLocksReady(true);
      }
    );

    return () => unsubscribe();
  }, [params.branchId, effectiveDate]);

  const resolved = useMemo(() => {
    return computeBranchTablesAvailability({
      branchId: params.branchId,
      date: effectiveDate,
      time: params.time,
      guestCount: params.guestCount,
      todayDate,
      tableConfigs,
      slotLocks,
    });
  }, [params.branchId, effectiveDate, params.time, params.guestCount, todayDate, tableConfigs, slotLocks]);

  const availableCount = resolved.tables.filter((t) => t.isAvailable).length;

  return {
    ...resolved,
    loading: params.branchId === "san-jose" && (!configsReady || !locksReady),
    availableCount,
    unavailableCount: resolved.tables.length - availableCount,
  };
}

/**
 * Live listener for the currently signed-in customer's own reservation statuses
 * so they can track Pending / Confirmed / Seated updates in real time.
 */
export function useUserLiveReservations(userId?: string): {
  reservations: TableReservationRecord[];
  loading: boolean;
} {
  const [reservations, setReservations] = useState<TableReservationRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) {
      setReservations([]);
      setLoading(false);
      return;
    }

    const services = getFirebaseClient();
    if (!services) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const myResQuery = query(
      collection(services.db, "reservations"),
      where("userId", "==", userId)
    );

    const unsubscribe = onSnapshot(
      myResQuery,
      (snapshot) => {
        const items: TableReservationRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: docSnap.id,
            referenceCode: String(data.referenceCode || ""),
            branchId: data.branchId === "sibalom" ? "sibalom" : "san-jose",
            branchName: String(data.branchName || ""),
            fullName: String(data.fullName || ""),
            phone: String(data.phone || ""),
            email: String(data.email || ""),
            partySize: String(data.partySize || ""),
            date: String(data.date || ""),
            time: String(data.time || ""),
            diningType: String(data.diningType || ""),
            samgyupSet: data.samgyupSet,
            unliPackage: data.unliPackage,
            tableId: typeof data.tableId === "string" ? data.tableId : undefined,
            tableLabel: typeof data.tableLabel === "string" ? data.tableLabel : undefined,
            menuSelection: typeof data.menuSelection === "string" ? data.menuSelection : undefined,
            notes: typeof data.notes === "string" ? data.notes : undefined,
            userId: String(data.userId || ""),
            authProvider: data.authProvider === "google" ? "google" : "password",
            emailVerified: Boolean(data.emailVerified),
            photoURL: typeof data.photoURL === "string" ? data.photoURL : undefined,
            status:
              data.status === "confirmed" ||
              data.status === "seated" ||
              data.status === "cancelled"
                ? data.status
                : "pending",
            createdAt: String(data.createdAt || ""),
            updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : undefined,
            reviewedBy: typeof data.reviewedBy === "string" ? data.reviewedBy : undefined,
          });
        });

        items.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setReservations(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  return { reservations, loading };
}
