"use client";

import React, { useMemo, useState } from "react";
import { Flame, Sparkles, Utensils, Check, Search, Armchair } from "lucide-react";
import {
  MENU_ITEMS,
  isUnlimitedItem,
  type ResolvedFloorTable,
  type SamgyupSetCode,
  type UnliPakCode,
} from "@pak-na-pak/shared";
import SamgyupSetSelector, {
  UnliPakSelector,
} from "@/components/reservation/SamgyupSetSelector";

export type TableDiningMode = "samgyupsal" | "unlimited" | "alacarte";

interface TableDiningActionPanelProps {
  selectedTable?: ResolvedFloorTable;
  diningMode: TableDiningMode;
  onChangeDiningMode: (mode: TableDiningMode) => void;
  samgyupSet: SamgyupSetCode;
  onChangeSamgyupSet: (code: SamgyupSetCode) => void;
  unliPackage: UnliPakCode;
  onChangeUnliPackage: (code: UnliPakCode) => void;
  selectedDishNames: string[];
  onToggleDishName: (name: string) => void;
  alwaysShowDiningOptions?: boolean;
  onProceedAction?: () => void;
  proceedLabel?: string;
}

export default function TableDiningActionPanel({
  selectedTable,
  diningMode,
  onChangeDiningMode,
  samgyupSet,
  onChangeSamgyupSet,
  unliPackage,
  onChangeUnliPackage,
  selectedDishNames,
  onToggleDishName,
  alwaysShowDiningOptions = false,
  onProceedAction,
  proceedLabel,
}: TableDiningActionPanelProps) {
  const [dishSearch, setDishSearch] = useState("");

  const regularDishes = useMemo(() => {
    const q = dishSearch.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (isUnlimitedItem(item)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }).slice(0, 12);
  }, [dishSearch]);

  if (!selectedTable && !alwaysShowDiningOptions) {
    return (
      <div className="p-4 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/70 text-center space-y-1.5">
        <div className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-pak-yellow text-pak-black shadow-2xs">
          <Armchair className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-xs sm:text-sm font-extrabold text-pak-black">
          Click any green Available table on the map above
        </p>
        <p className="text-[11px] text-zinc-600">
          Once you tap a table, you can choose{" "}
          <strong>Unlimited Samgyupsal</strong>,{" "}
          <strong>Unli Pak na Pak</strong>, or{" "}
          <strong>Others in the Menu</strong> for that table.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-2xl border-2 border-pak-yellow bg-amber-50/50 space-y-4">
      {selectedTable ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-amber-200/80">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-pak-black text-pak-yellow font-display font-black text-sm shadow-2xs">
              {selectedTable.label}
            </span>
            <div>
              <h4 className="font-display font-black text-sm sm:text-base text-pak-black">
                What would you like at {selectedTable.label}?
              </h4>
              <p className="text-[11px] text-zinc-600">
                {selectedTable.zone} • Up to {selectedTable.maxSeats} seats
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-900 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full self-start sm:self-center">
            <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>Table Selected</span>
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-amber-200/80">
          <div className="flex items-center gap-2">
            <Armchair className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            <span className="text-xs font-extrabold text-pak-black">
              Choose Dining Preference (and tap an open table above if booking San Jose)
            </span>
          </div>
        </div>
      )}

      {/* 3 Primary Dining Choices */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        role="group"
        aria-label={
          selectedTable
            ? `Choose dining experience for ${selectedTable.label}`
            : "Choose dining experience"
        }
      >
        {[
          {
            id: "samgyupsal" as const,
            title: "Samgyupsal Unli",
            subtitle: "Korean Grill Feast • ₱249–₱499/hd",
            icon: Flame,
          },
          {
            id: "unlimited" as const,
            title: "Unli Pak na Pak",
            subtitle: "Eat-All-You-Can Chicken • ₱239–₱299/hd",
            icon: Sparkles,
          },
          {
            id: "alacarte" as const,
            title: "Others in the Menu",
            subtitle: "Solo meals, buckets, sizzling & pasta",
            icon: Utensils,
          },
        ].map((option) => {
          const Icon = option.icon;
          const active = diningMode === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChangeDiningMode(option.id)}
              className={`min-h-[56px] p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                active
                  ? "bg-pak-black text-white border-pak-black ring-2 ring-pak-yellow shadow-md"
                  : "bg-white text-zinc-800 border-zinc-200 hover:border-pak-yellow hover:bg-amber-50/40"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  active
                    ? "bg-pak-yellow text-pak-black"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="font-display font-black text-xs block leading-tight">
                  {option.title}
                </span>
                <span
                  className={`text-[10px] block mt-0.5 leading-snug ${
                    active ? "text-zinc-300" : "text-zinc-500"
                  }`}
                >
                  {option.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sub-option Picker */}
      {diningMode === "samgyupsal" && (
        <SamgyupSetSelector
          value={samgyupSet}
          onChange={onChangeSamgyupSet}
          heading={
            selectedTable
              ? `Choose Samgyupsal Package for ${selectedTable.label} (Dine-In Only)`
              : "Choose Samgyupsal Package (Dine-In Only)"
          }
        />
      )}

      {diningMode === "unlimited" && (
        <UnliPakSelector
          value={unliPackage}
          onChange={onChangeUnliPackage}
          heading={
            selectedTable
              ? `Choose Unli Pak Package for ${selectedTable.label} (Seat Reservation)`
              : "Choose Unli Pak Package (Seat Reservation)"
          }
        />
      )}

      {diningMode === "alacarte" && (
        <div className="bg-white rounded-xl p-3.5 border border-zinc-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold text-zinc-900 block">
                {selectedTable
                  ? `Pick Menu Items for ${selectedTable.label} (Optional)`
                  : "Pick Menu Items (Optional)"}
              </span>
              <span className="text-[11px] text-zinc-500">
                Let our kitchen know what dishes you plan to order (or leave blank to order at the table).
              </span>
            </div>
            {selectedDishNames.length > 0 && (
              <span className="text-[11px] font-black bg-pak-yellow text-pak-black px-2.5 py-1 rounded-full shrink-0 self-start sm:self-center">
                {selectedDishNames.length} selected
              </span>
            )}
          </div>

          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-3"
              aria-hidden="true"
            />
            <input
              type="text"
              value={dishSearch}
              onChange={(e) => setDishSearch(e.target.value)}
              placeholder="Search chicken buckets, sizzling, spaghetti, drinks..."
              aria-label="Filter menu dishes for table reservation"
              className="w-full min-h-[38px] text-xs pl-8 pr-3 py-2 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
            {regularDishes.map((dish) => {
              const checked = selectedDishNames.includes(dish.name);
              return (
                <button
                  key={dish.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => onToggleDishName(dish.name)}
                  className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                    checked
                      ? "bg-pak-black text-white border-pak-black font-bold"
                      : "bg-zinc-50 text-zinc-800 border-zinc-200 hover:bg-amber-50"
                  }`}
                >
                  <span className="truncate font-semibold">{dish.name}</span>
                  <span
                    className={`shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full ${
                      checked
                        ? "bg-pak-yellow text-pak-black"
                        : "bg-white text-zinc-700 border border-zinc-200"
                    }`}
                  >
                    ₱{dish.price}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {onProceedAction && selectedTable && (
        <button
          type="button"
          onClick={onProceedAction}
          className="w-full min-h-[48px] bg-pak-black hover:bg-zinc-800 text-pak-yellow font-extrabold text-sm py-3 px-4 rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
        >
          <span>{proceedLabel || `Reserve ${selectedTable.label} Now`}</span>
        </button>
      )}
    </div>
  );
}
