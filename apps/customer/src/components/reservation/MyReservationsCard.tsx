"use client";

import React from "react";
import { Calendar, Clock, ShieldCheck, UserCheck, XCircle } from "lucide-react";
import type { TableReservationRecord } from "@pak-na-pak/shared";

interface MyReservationsCardProps {
  reservations: TableReservationRecord[];
  loading: boolean;
}

export default function MyReservationsCard({
  reservations,
  loading,
}: MyReservationsCardProps) {
  if (loading && reservations.length === 0) {
    return (
      <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-600 font-semibold">
        Checking your live reservation statuses...
      </div>
    );
  }

  if (reservations.length === 0) {
    return null;
  }

  return (
    <div className="bg-zinc-50 rounded-2xl p-3.5 border border-zinc-200 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-black uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
          <span>Your Live Reservation Requests ({reservations.length})</span>
        </span>
        <span className="text-[10px] font-bold text-zinc-500">Live Firestore Sync</span>
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto pr-0.5">
        {reservations.slice(0, 4).map((res) => (
          <div
            key={res.id}
            className="p-2.5 rounded-xl bg-white border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono font-black text-[11px] text-pak-black bg-pak-yellow/35 px-1.5 py-0.5 rounded">
                  {res.referenceCode}
                </span>
                {res.tableLabel && (
                  <span className="font-extrabold text-[11px] text-zinc-900 bg-zinc-100 border border-zinc-300 px-2 py-0.5 rounded-full">
                    {res.tableLabel}
                  </span>
                )}
                <span className="text-[11px] text-zinc-600 font-semibold">
                  {res.date} • {res.time}
                </span>
              </div>
              <p className="text-[11px] text-zinc-700 font-medium truncate">
                {res.branchName} • {res.partySize} • {res.diningType}
              </p>
              {res.menuSelection && (
                <p className="text-[10px] text-zinc-500 truncate">
                  Menu choices: {res.menuSelection}
                </p>
              )}
            </div>

            <div className="shrink-0">
              {res.status === "pending" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full border border-amber-300">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  <span>Pending Confirmation</span>
                </span>
              )}
              {res.status === "confirmed" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-full border border-emerald-300">
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                  <span>Confirmed</span>
                </span>
              )}
              {res.status === "seated" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black bg-blue-100 text-blue-900 px-2.5 py-1 rounded-full border border-blue-300">
                  <UserCheck className="w-3 h-3" aria-hidden="true" />
                  <span>Seated</span>
                </span>
              )}
              {res.status === "cancelled" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black bg-zinc-200 text-zinc-700 px-2.5 py-1 rounded-full">
                  <XCircle className="w-3 h-3" aria-hidden="true" />
                  <span>Cancelled</span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
