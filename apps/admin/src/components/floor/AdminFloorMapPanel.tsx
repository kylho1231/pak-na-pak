"use client";

import React, { useEffect, useState } from "react";
import {
  Armchair,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  Minus,
  Plus,
  UserCheck,
  Users,
} from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import {
  buildBranchTableKey,
  computeBranchTablesAvailability,
  getLocalIsoDate,
  RESERVATION_TIME_SLOTS,
  SAN_JOSE_CASHIER_LANDMARK,
  type BranchTableConfigRecord,
  type ResolvedFloorTable,
  type TableReservationRecord,
  type TableSlotLockRecord,
} from "@pak-na-pak/shared";
import { getFirebaseAdminClient } from "@/lib/firebase";

interface AdminFloorMapPanelProps {
  adminEmail: string;
  tableConfigs: BranchTableConfigRecord[];
  slotLocks: TableSlotLockRecord[];
  reservations: TableReservationRecord[];
  onInspectReservation: (reservation: TableReservationRecord) => void;
}

export default function AdminFloorMapPanel({
  adminEmail,
  tableConfigs,
  slotLocks,
  reservations,
  onInspectReservation,
}: AdminFloorMapPanelProps) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [todayDate, setTodayDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("06:00 PM (Dinner Rush)");
  const [selectedTableId, setSelectedTableId] = useState<string>("table-1");
  const [savingTableKey, setSavingTableKey] = useState<string | null>(null);
  const [tableError, setTableError] = useState<string | null>(null);

  useEffect(() => {
    const today = getLocalIsoDate();
    setTodayDate(today);
    setSelectedDate((prev) => prev || today);
  }, []);

  const effectiveAdminDate = selectedDate || todayDate;

  const floorState = computeBranchTablesAvailability({
    branchId: "san-jose",
    date: effectiveAdminDate,
    time: selectedTime,
    guestCount: 1,
    todayDate,
    tableConfigs,
    slotLocks,
  });

  const selectedTable =
    floorState.tables.find((t) => t.id === selectedTableId) || floorState.tables[0];

  const matchingReservationsForTable = selectedTable
    ? reservations.filter(
        (res) =>
          res.branchId === "san-jose" &&
          res.tableId === selectedTable.id &&
          res.date === effectiveAdminDate &&
          res.status !== "cancelled"
      )
    : [];

  const updateTableConfig = async (
    table: ResolvedFloorTable,
    patch: { walkInStatus?: "available" | "occupied"; maxSeats?: number }
  ) => {
    const services = getFirebaseAdminClient();
    if (!services) return;
    setTableError(null);

    const key = buildBranchTableKey("san-jose", table.id);
    setSavingTableKey(key);

    try {
      const nextWalkIn = patch.walkInStatus ?? table.walkInStatus;
      const nextSeats =
        typeof patch.maxSeats === "number"
          ? Math.max(1, Math.min(24, Math.round(patch.maxSeats)))
          : table.maxSeats;

      await setDoc(doc(services.db, "branchTables", key), {
        branchId: "san-jose",
        tableId: table.id,
        walkInStatus: nextWalkIn,
        maxSeats: nextSeats,
        updatedAt: new Date().toISOString(),
        updatedBy: adminEmail,
      });
    } catch {
      setTableError(`Could not save changes for ${table.label}. Please retry.`);
    } finally {
      setSavingTableKey(null);
    }
  };

  const occupiedCount = floorState.tables.filter((t) => t.walkInOccupiedNow).length;
  const reservedSlotCount = floorState.tables.filter((t) => t.isLockedByReservation).length;
  const openNowCount = floorState.tables.filter(
    (t) => !t.walkInOccupiedNow && !t.isLockedByReservation
  ).length;

  return (
    <section className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-pak-yellow/20 text-pak-yellow flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display font-black text-xl text-white">
              San Jose Live Floor Plan &amp; Table Controls
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Tap any table to toggle walk-in occupancy or adjust seat capacity; confirmed bookings auto-lock for their date &amp; time slot.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold px-3 py-1.5 rounded-xl">
            Open: <strong>{openNowCount}</strong>
          </span>
          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold px-3 py-1.5 rounded-xl">
            Walk-In Occupied: <strong>{occupiedCount}</strong>
          </span>
          <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold px-3 py-1.5 rounded-xl">
            Slot Locked: <strong>{reservedSlotCount}</strong>
          </span>
        </div>
      </div>

      {/* Filter Bar for Admin Floor Map Inspection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800">
        <div className="space-y-1">
          <label
            htmlFor="admin-map-date"
            className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-pak-yellow" aria-hidden="true" />
            <span>Inspect Floor Date</span>
          </label>
          <input
            id="admin-map-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-hidden focus:border-pak-yellow"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="admin-map-time"
            className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-pak-yellow" aria-hidden="true" />
            <span>Inspect Time Slot</span>
          </label>
          <select
            id="admin-map-time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-hidden focus:border-pak-yellow"
          >
            {RESERVATION_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      {tableError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-950/50 border border-red-900/60 text-xs font-bold text-red-300"
        >
          {tableError}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Floor Plan Canvas (8 cols) */}
        <div className="xl:col-span-8 w-full overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-2">
          <div className="relative min-w-[600px] w-full aspect-[16/11] select-none rounded-xl bg-zinc-900/60">
            <div
              aria-hidden="true"
              className="absolute left-3 top-2.5 text-[10px] font-black uppercase tracking-wider text-zinc-400 bg-zinc-950/80 px-2.5 py-1 rounded-lg border border-zinc-800"
            >
              Square Zone (T1–T9)
            </div>

            <div
              style={{
                left: `${SAN_JOSE_CASHIER_LANDMARK.xPercent}%`,
                top: `${SAN_JOSE_CASHIER_LANDMARK.yPercent}%`,
                width: `${SAN_JOSE_CASHIER_LANDMARK.wPercent}%`,
                height: `${SAN_JOSE_CASHIER_LANDMARK.hPercent}%`,
              }}
              className="absolute rounded-xl bg-lime-400/90 text-zinc-950 border border-lime-300 font-display font-black text-xs tracking-wider flex items-center justify-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{SAN_JOSE_CASHIER_LANDMARK.label}</span>
            </div>

            {floorState.tables.map((table) => {
              const isSelected = selectedTable?.id === table.id;
              const isWalkInOccupied = table.walkInOccupiedNow;
              const isBooked = table.isLockedByReservation;

              const badgeText = isWalkInOccupied
                ? "Walk-In"
                : isBooked
                ? table.activeLockStatus === "seated"
                  ? "Seated"
                  : "Confirmed"
                : `${table.maxSeats} seats`;

              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => setSelectedTableId(table.id)}
                  aria-pressed={isSelected}
                  style={{
                    left: `${table.xPercent}%`,
                    top: `${table.yPercent}%`,
                    width: `${table.wPercent}%`,
                    height: `${table.hPercent}%`,
                  }}
                  className={`absolute rounded-xl flex flex-col items-center justify-center p-1 transition-all cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
                    isSelected
                      ? "bg-pak-yellow text-pak-black border-2 border-white ring-2 ring-pak-yellow shadow-lg scale-[1.03] z-10"
                      : isWalkInOccupied
                      ? "bg-amber-500/20 text-amber-200 border-2 border-amber-500/70 hover:bg-amber-500/30"
                      : isBooked
                      ? "bg-blue-500/20 text-blue-200 border-2 border-blue-500/70 hover:bg-blue-500/30"
                      : "bg-emerald-500/15 text-emerald-200 border-2 border-emerald-500/60 hover:bg-emerald-500/25"
                  }`}
                >
                  <span className="font-display font-black text-xs sm:text-sm leading-none">
                    {table.shortLabel}
                  </span>
                  <span className="mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-black/30 truncate max-w-[54px]">
                    {badgeText}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Table Inspector & Actions (4 cols) */}
        {selectedTable && (
          <div className="xl:col-span-4 bg-zinc-950 rounded-2xl p-4 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-pak-yellow text-pak-black font-display font-black flex items-center justify-center shadow">
                  {selectedTable.shortLabel}
                </div>
                <div>
                  <h3 className="font-display font-black text-base text-white">
                    {selectedTable.label}
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    {selectedTable.zone} • {selectedTable.shape === "square" ? "Square" : "Long"}
                  </p>
                </div>
              </div>

              <span
                className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                  selectedTable.walkInOccupiedNow
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : selectedTable.isLockedByReservation
                    ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                    : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                }`}
              >
                {selectedTable.walkInOccupiedNow
                  ? "Walk-In Occupied"
                  : selectedTable.isLockedByReservation
                  ? "Slot Locked"
                  : "Available"}
              </span>
            </div>

            {/* Walk-In Toggle */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Walk-In / Floor Status
              </span>
              <button
                type="button"
                disabled={savingTableKey === buildBranchTableKey("san-jose", selectedTable.id)}
                onClick={() =>
                  updateTableConfig(selectedTable, {
                    walkInStatus: selectedTable.walkInOccupiedNow ? "available" : "occupied",
                  })
                }
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 border transition-colors cursor-pointer disabled:opacity-60 ${
                  selectedTable.walkInOccupiedNow
                    ? "bg-emerald-500 hover:bg-emerald-600 text-black border-emerald-400"
                    : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-500/50"
                }`}
              >
                {selectedTable.walkInOccupiedNow ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Mark Walk-In Free (Available)</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Mark Walk-In Occupied Now</span>
                  </>
                )}
              </button>
            </div>

            {/* Seat Capacity Editor */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-pak-yellow" aria-hidden="true" />
                <span>Seat Capacity (Max Guests)</span>
              </span>
              <div className="flex items-center justify-between gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-2">
                <button
                  type="button"
                  disabled={
                    selectedTable.maxSeats <= 1 ||
                    savingTableKey === buildBranchTableKey("san-jose", selectedTable.id)
                  }
                  onClick={() =>
                    updateTableConfig(selectedTable, {
                      maxSeats: selectedTable.maxSeats - 1,
                    })
                  }
                  aria-label={`Decrease max seats for ${selectedTable.label}`}
                  className="min-w-[40px] min-h-[40px] rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-display font-black text-lg text-pak-yellow">
                  {selectedTable.maxSeats} Seats
                </span>
                <button
                  type="button"
                  disabled={
                    selectedTable.maxSeats >= 24 ||
                    savingTableKey === buildBranchTableKey("san-jose", selectedTable.id)
                  }
                  onClick={() =>
                    updateTableConfig(selectedTable, {
                      maxSeats: selectedTable.maxSeats + 1,
                    })
                  }
                  aria-label={`Increase max seats for ${selectedTable.label}`}
                  className="min-w-[40px] min-h-[40px] rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Reservations linked to this table on inspected date */}
            <div className="space-y-2 pt-2 border-t border-zinc-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Armchair className="w-3.5 h-3.5 text-pak-yellow" aria-hidden="true" />
                <span>
                  {selectedTable.label} Bookings ({effectiveAdminDate || "Today"})
                </span>
              </span>

              {matchingReservationsForTable.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No active online reservations assigned to {selectedTable.label} on {selectedDate}.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {matchingReservationsForTable.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => onInspectReservation(res)}
                      className="w-full text-left p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-white truncate">{res.fullName}</span>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-zinc-800 text-pak-yellow">
                          {res.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                        <UserCheck className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {res.time} • {res.partySize}
                        </span>
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
