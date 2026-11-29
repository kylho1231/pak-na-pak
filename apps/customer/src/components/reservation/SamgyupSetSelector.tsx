"use client";

import React from "react";
import { Flame, Sparkles } from "lucide-react";
import {
  SAMGYUP_SETS,
  UNLI_PAK_PACKAGES,
  type SamgyupSetCode,
  type UnliPakCode,
} from "@pak-na-pak/shared";

interface PackageOptionItem<T extends string> {
  id: string;
  code: T;
  pricePerHead: number;
  badgeText?: string;
  tagline: string;
  highlights: string;
}

interface UnlimitedPackageGridProps<T extends string> {
  heading: string;
  constraintPill: string;
  icon: "flame" | "sparkles";
  options: PackageOptionItem<T>[];
  value: T;
  onChange: (code: T) => void;
}

function UnlimitedPackageGrid<T extends string>({
  heading,
  constraintPill,
  icon,
  options,
  value,
  onChange,
}: UnlimitedPackageGridProps<T>) {
  const Icon = icon === "flame" ? Flame : Sparkles;

  return (
    <div className="space-y-2 rounded-2xl bg-amber-50/70 border border-amber-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[11px] font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          <span>{heading}</span>
        </span>
        <span className="text-[10px] font-bold text-amber-900 bg-pak-yellow px-2 py-0.5 rounded-full">
          {constraintPill}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {options.map((opt) => {
          const isSelected = value === opt.code;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.code)}
              aria-pressed={isSelected}
              className={`text-left p-2.5 rounded-xl border-2 transition-all cursor-pointer min-h-[44px] flex flex-col justify-between gap-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                isSelected
                  ? "bg-white border-pak-black shadow-md ring-2 ring-pak-yellow"
                  : "bg-white/85 border-zinc-200 hover:border-amber-400"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-black text-pak-black">
                  <span>{opt.code}</span>
                  {opt.badgeText && (
                    <span className="text-[9px] font-extrabold bg-pak-yellow text-pak-black px-1.5 py-0.5 rounded-full">
                      {opt.badgeText}
                    </span>
                  )}
                </span>
                <span className="text-xs font-black text-amber-800">
                  ₱{opt.pricePerHead}
                  <span className="text-[10px] font-semibold text-zinc-500">/hd</span>
                </span>
              </div>
              <p className="text-[11px] font-bold text-zinc-800 leading-tight line-clamp-2">
                {opt.tagline}
              </p>
              <p className="text-[10px] text-zinc-600 line-clamp-2 leading-snug">
                {opt.highlights}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SamgyupSetSelectorProps {
  value: SamgyupSetCode;
  onChange: (code: SamgyupSetCode) => void;
  heading?: string;
}

/**
 * Interactive Set A / Set B / Set C selector for dine-in Samgyupsal seat reservations.
 */
export default function SamgyupSetSelector({
  value,
  onChange,
  heading = "Choose Your Unli Samgyupsal Set (Dine-In Only)",
}: SamgyupSetSelectorProps) {
  return (
    <UnlimitedPackageGrid
      heading={heading}
      constraintPill="Min. 2 Persons • 2 Hours"
      icon="flame"
      value={value}
      onChange={onChange}
      options={SAMGYUP_SETS.map((s) => ({
        id: s.id,
        code: s.code,
        pricePerHead: s.pricePerHead,
        badgeText: s.highlightBadge
          ? s.code === "Set B"
            ? "Popular"
            : s.code === "Set C"
            ? "VIP"
            : "Sulit"
          : undefined,
        tagline: s.tagline,
        highlights: s.unlimitedItems.slice(0, 3).join(" • "),
      }))}
    />
  );
}

interface UnliPakSelectorProps {
  value: UnliPakCode;
  onChange: (code: UnliPakCode) => void;
  heading?: string;
}

/**
 * Interactive Unli Pak A / B / C selector for dine-in Unlimited Chicken seat reservations.
 */
export function UnliPakSelector({
  value,
  onChange,
  heading = "Choose Your Unli Chicken Package (Seat Reservation)",
}: UnliPakSelectorProps) {
  return (
    <UnlimitedPackageGrid
      heading={heading}
      constraintPill="Dine-In Seats Only • No Leftovers"
      icon="sparkles"
      value={value}
      onChange={onChange}
      options={UNLI_PAK_PACKAGES.map((pkg) => ({
        id: pkg.id,
        code: pkg.code,
        pricePerHead: pkg.pricePerHead,
        badgeText: pkg.highlightBadge,
        tagline: pkg.tagline,
        highlights: pkg.inclusions.join(" • "),
      }))}
    />
  );
}
