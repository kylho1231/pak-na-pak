"use client";

import React from "react";
import { CheckCircle2, Lock, Users, CreditCard, MapPin } from "lucide-react";
import {
  SAN_JOSE_CASHIER_LANDMARK,
  type ResolvedFloorTable,
} from "@pak-na-pak/shared";

interface SanJoseFloorMapProps {
  tables: ResolvedFloorTable[];
  selectedTableId?: string;
  onSelectTable: (table: ResolvedFloorTable) => void;
  loading?: boolean;
  guestCount: number;
  isLargeParty?: boolean;
  selectedTimeLabel?: string;
  selectedDate?: string;
}

export default function SanJoseFloorMap({
  tables,
  selectedTableId,
  onSelectTable,
  loading = false,
  guestCount,
  isLargeParty = false,
  selectedTimeLabel,
  selectedDate,
}: SanJoseFloorMapProps) {
  const availableCount = tables.filter((t) => t.isAvailable).length;
  const unavailableCount = tables.length - availableCount;

  return (
    <div className="space-y-3">
      {/* Header & Live Status Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-pak-black shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-extrabold text-zinc-900">
              San Jose Main Floor Plan (18 Tables)
            </p>
            <p className="text-[11px] text-zinc-600">
              {selectedDate ? `${selectedDate}` : "Today"}
              {selectedTimeLabel ? ` • ${selectedTimeLabel}` : ""} • {guestCount}{" "}
              {guestCount === 1 ? "guest" : "guests"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>{availableCount} Available</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-200 text-zinc-800 border border-zinc-300">
            <Lock className="w-3 h-3 text-zinc-600" aria-hidden="true" />
            <span>{unavailableCount} Unavailable</span>
          </span>
        </div>
      </div>

      {isLargeParty && (
        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] font-semibold text-amber-950 flex items-center gap-2">
          <Users className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <span>
            Large party ({guestCount} guests): pick any open table as your primary table and staff will combine adjacent tables for your group.
          </span>
        </div>
      )}

      {/* Legend Bar (never color-only: icon + label + border style) */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-700 px-1">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="w-3.5 h-3.5 rounded bg-emerald-100 border-2 border-emerald-500 inline-block" />
          <span>Available (Click to choose)</span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="w-3.5 h-3.5 rounded bg-pak-black border-2 border-pak-yellow inline-block" />
          <span>Selected Table</span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="w-3.5 h-3.5 rounded bg-zinc-200 border-2 border-zinc-400 inline-block" />
          <span>Unavailable (Occupied / Reserved)</span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="w-3.5 h-3.5 rounded bg-amber-50 border-2 border-dashed border-amber-400 inline-block" />
          <span>Too Small for {guestCount} Guests</span>
        </span>
      </div>

      {/* Responsive Floor Plan Canvas (scrolls horizontally only inside card on small phones) */}
      <div className="w-full overflow-x-auto rounded-2xl border-2 border-zinc-300 bg-zinc-100/90 shadow-inner">
        <div
          className="relative min-w-[620px] w-full aspect-[16/11] select-none"
          role="group"
          aria-label="San Jose Main interactive restaurant table map"
        >
          {/* Subtle architectural floor grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-35 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(161,161,170,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(161,161,170,0.22) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* Zone Labels */}
          <div
            aria-hidden="true"
            className="absolute left-3 top-2.5 text-[10px] font-black uppercase tracking-wider text-zinc-600 bg-white/85 px-2.5 py-1 rounded-lg border border-zinc-300"
          >
            Main Square Tables (T1–T9)
          </div>

          <div
            aria-hidden="true"
            className="hidden sm:flex items-center justify-center absolute left-[52%] top-6 bottom-6 w-[8%] border-x border-dashed border-zinc-300/80 text-[10px] font-bold uppercase tracking-widest text-zinc-500"
            style={{ writingMode: "vertical-rl" }}
          >
            Walkway Aisle
          </div>

          {/* CASHIER Landmark (Top-Right Wing matching layout image) */}
          <div
            aria-label="Cashier counter landmark"
            style={{
              left: `${SAN_JOSE_CASHIER_LANDMARK.xPercent}%`,
              top: `${SAN_JOSE_CASHIER_LANDMARK.yPercent}%`,
              width: `${SAN_JOSE_CASHIER_LANDMARK.wPercent}%`,
              height: `${SAN_JOSE_CASHIER_LANDMARK.hPercent}%`,
            }}
            className="absolute rounded-xl bg-lime-300 border-2 border-lime-600 text-zinc-950 font-display font-black text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-xs"
          >
            <CreditCard className="w-3.5 h-3.5 text-zinc-900 shrink-0" aria-hidden="true" />
            <span>{SAN_JOSE_CASHIER_LANDMARK.label}</span>
          </div>

          {/* 18 Interactive Tables (T1-T18) */}
          {tables.map((table) => {
            const isSelected = selectedTableId === table.id;
            const isAvailable = table.isAvailable;
            const isSmall = table.unavailableReason === "too_small";
            const statusText = isSelected
              ? "Selected"
              : isAvailable
              ? `${table.maxSeats} seats`
              : isSmall
              ? `Max ${table.maxSeats}`
              : table.unavailableReason === "occupied_now"
              ? "Occupied"
              : "Reserved";

            const reasonDescription = isAvailable
              ? `Available, up to ${table.maxSeats} seats. Click to select dining options.`
              : isSmall
              ? `Unavailable because capacity is ${table.maxSeats} seats for ${guestCount} guests.`
              : table.unavailableReason === "occupied_now"
              ? "Currently occupied by walk-in guests."
              : "Already booked for this date and time slot.";

            return (
              <button
                key={table.id}
                type="button"
                disabled={!isAvailable}
                aria-pressed={isSelected}
                aria-label={`${table.label}, ${table.zone}, ${reasonDescription}`}
                title={`${table.label} (${table.maxSeats} seats) — ${
                  isAvailable ? "Click to choose meal at this table" : reasonDescription
                }`}
                onClick={() => {
                  if (isAvailable) onSelectTable(table);
                }}
                style={{
                  left: `${table.xPercent}%`,
                  top: `${table.yPercent}%`,
                  width: `${table.wPercent}%`,
                  height: `${table.hPercent}%`,
                }}
                className={`absolute rounded-xl flex flex-col items-center justify-center p-1 transition-all duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black focus-visible:ring-offset-1 ${
                  isSelected
                    ? "bg-pak-black text-white border-2 border-pak-yellow ring-2 ring-pak-yellow/70 shadow-lg scale-[1.03] z-10 cursor-pointer"
                    : isAvailable
                    ? "bg-emerald-50 hover:bg-pak-yellow/90 text-emerald-950 hover:text-pak-black border-2 border-emerald-500 hover:border-pak-black shadow-xs hover:shadow-md cursor-pointer"
                    : isSmall
                    ? "bg-amber-50/75 text-amber-900 border-2 border-dashed border-amber-400 cursor-not-allowed opacity-80"
                    : "bg-zinc-200/95 text-zinc-600 border-2 border-zinc-400 cursor-not-allowed opacity-85"
                }`}
              >
                <span
                  className={`font-display font-black leading-none ${
                    table.shape === "vertical" ? "text-xs sm:text-sm" : "text-xs sm:text-sm"
                  }`}
                >
                  {table.shortLabel}
                </span>

                <span
                  className={`mt-1 inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] font-bold leading-none px-1.5 py-0.5 rounded-full ${
                    isSelected
                      ? "bg-pak-yellow text-pak-black"
                      : isAvailable
                      ? "bg-emerald-200/80 text-emerald-950"
                      : isSmall
                      ? "bg-amber-200/70 text-amber-950"
                      : "bg-zinc-300 text-zinc-700"
                  }`}
                >
                  {isAvailable ? (
                    <CheckCircle2 className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate max-w-[54px]">{statusText}</span>
                </span>
              </button>
            );
          })}

          {loading && (
            <div className="absolute inset-x-0 bottom-2 flex justify-center pointer-events-none">
              <span className="text-[11px] font-bold bg-zinc-900/90 text-pak-yellow px-3 py-1 rounded-full shadow">
                Syncing live table status...
              </span>
            </div>
          )}
        </div>
      </div>

      <p className="text-[11px] text-zinc-500 sm:hidden text-center">
        Swipe the map left/right to inspect all 18 tables, then tap any green Available table.
      </p>
    </div>
  );
}
