"use client";

import React from "react";
import { Flame } from "lucide-react";
import { SAMGYUP_SETS, type SamgyupSetCode } from "@pak-na-pak/shared";

interface SamgyupSetSelectorProps {
  value: SamgyupSetCode;
  onChange: (code: SamgyupSetCode) => void;
  heading?: string;
}

/**
 * Interactive Set A / Set B / Set C selector for dine-in Samgyupsal reservations.
 */
export default function SamgyupSetSelector({
  value,
  onChange,
  heading = "Choose Your Unli Samgyupsal Set (Dine-In Only)",
}: SamgyupSetSelectorProps) {
  return (
    <div className="space-y-2 rounded-2xl bg-amber-50/70 border border-amber-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[11px] font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          <span>{heading}</span>
        </span>
        <span className="text-[10px] font-bold text-amber-900 bg-pak-yellow px-2 py-0.5 rounded-full">
          Min. 2 Persons • 2 Hours
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {SAMGYUP_SETS.map((setOption) => {
          const isSelected = value === setOption.code;
          return (
            <button
              key={setOption.id}
              type="button"
              onClick={() => onChange(setOption.code)}
              aria-pressed={isSelected}
              className={`text-left p-2.5 rounded-xl border-2 transition-all cursor-pointer min-h-[44px] flex flex-col justify-between gap-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                isSelected
                  ? "bg-white border-pak-black shadow-md ring-2 ring-pak-yellow"
                  : "bg-white/85 border-zinc-200 hover:border-amber-400"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-black text-pak-black">
                  <span>{setOption.code}</span>
                  {setOption.highlightBadge && (
                    <span className="text-[9px] font-extrabold bg-pak-yellow text-pak-black px-1.5 py-0.5 rounded-full">
                      {setOption.code === "Set B" ? "Popular" : setOption.code === "Set C" ? "VIP" : "Sulit"}
                    </span>
                  )}
                </span>
                <span className="text-xs font-black text-amber-800">
                  ₱{setOption.pricePerHead}
                  <span className="text-[10px] font-semibold text-zinc-500">/hd</span>
                </span>
              </div>
              <p className="text-[11px] font-bold text-zinc-800 leading-tight line-clamp-2">
                {setOption.tagline}
              </p>
              <p className="text-[10px] text-zinc-600 line-clamp-2 leading-snug">
                {setOption.unlimitedItems.slice(0, 3).join(" • ")}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
