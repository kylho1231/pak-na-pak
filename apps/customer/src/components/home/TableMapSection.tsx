"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, Users, ArrowRight } from "lucide-react";
import {
  RESERVATION_TIME_SLOTS,
  getLocalIsoDate,
  type SamgyupSetCode,
  type UnliPakCode,
} from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { useSanJoseFloorMapState } from "@/lib/floorMapService";
import SanJoseFloorMap from "@/components/reservation/SanJoseFloorMap";
import TableDiningActionPanel, {
  type TableDiningMode,
} from "@/components/reservation/TableDiningActionPanel";
import { ScrollReveal } from "@/components/ui/ScrollMotion";

export default function TableMapSection() {
  const { openReservationModal } = useCart();

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [todayDate, setTodayDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("06:00 PM (Dinner Rush)");
  const [partySize, setPartySize] = useState<string>("4");
  const [selectedTableId, setSelectedTableId] = useState<string | undefined>(undefined);
  const [diningMode, setDiningMode] = useState<TableDiningMode>("samgyupsal");
  const [samgyupSet, setSamgyupSet] = useState<SamgyupSetCode>("Set B");
  const [unliPackage, setUnliPackage] = useState<UnliPakCode>("Unli Pak B");
  const [selectedDishNames, setSelectedDishNames] = useState<string[]>([]);

  useEffect(() => {
    const today = getLocalIsoDate();
    setTodayDate(today);
    setSelectedDate((prev) => prev || today);
  }, []);

  const numericGuests = /^[1-9]\d*$/.test(partySize.trim()) ? Number(partySize) : 1;

  const floorState = useSanJoseFloorMapState({
    branchId: "san-jose",
    date: selectedDate || todayDate,
    time: selectedTime,
    guestCount: numericGuests,
  });

  const selectedTable = floorState.tables.find((t) => t.id === selectedTableId);

  // If the selected table becomes unavailable when date/time/party size changes, clear selection
  useEffect(() => {
    if (!selectedTableId) return;
    const match = floorState.tables.find((t) => t.id === selectedTableId);
    if (!match || !match.isAvailable) {
      setSelectedTableId(undefined);
    }
  }, [selectedTableId, floorState.tables]);

  const handleToggleDish = (dishName: string) => {
    setSelectedDishNames((prev) =>
      prev.includes(dishName)
        ? prev.filter((item) => item !== dishName)
        : [...prev, dishName]
    );
  };

  const handleProceedReservation = () => {
    if (!selectedTable) return;

    const diningLabel =
      diningMode === "samgyupsal"
        ? "Unlimited Samgyupsal Grill"
        : diningMode === "unlimited"
        ? "Unlimited Chicken & Rice"
        : "₱99 Meals & Chao Fan";

    openReservationModal(
      "san-jose",
      diningLabel,
      diningMode === "samgyupsal" ? samgyupSet : undefined,
      diningMode === "unlimited" ? unliPackage : undefined,
      {
        tableId: selectedTable.id,
        tableLabel: selectedTable.label,
        date: selectedDate,
        time: selectedTime,
        partySize: String(numericGuests),
        menuSelection:
          diningMode === "alacarte" && selectedDishNames.length > 0
            ? selectedDishNames.join(", ")
            : undefined,
      }
    );
  };

  return (
    <section
      id="table-map"
      className="scroll-mt-24 py-16 sm:py-20 bg-white border-t border-zinc-200 w-full max-w-full overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <ScrollReveal className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-950 font-black text-xs uppercase px-3.5 py-1.5 rounded-full border border-emerald-300 tracking-wide">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>Live Restaurant Floor Plan • San Jose Main</span>
          </div>

          <h2 className="font-display font-black text-3xl sm:text-4xl text-pak-black tracking-tight">
            Check Open Tables &amp; Reserve Your Spot
          </h2>
          <p className="text-zinc-600 max-w-2xl mx-auto text-sm sm:text-base">
            Pick your date, time, and guest count below to see available tables (green) and unavailable tables (locked). Tap any open table to choose <strong>Samgyupsal Unli</strong>, <strong>Unli Pak na Pak</strong>, or <strong>Other Menu Items</strong>.
          </p>
        </ScrollReveal>

        <ScrollReveal
          delay={0.08}
          className="bg-zinc-50 rounded-3xl p-4 sm:p-7 border border-zinc-200 shadow-lg space-y-6"
        >
          {/* Date, Time & Party Size Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-zinc-200 shadow-2xs">
            <div className="space-y-1">
              <label
                htmlFor="map-filter-date"
                className="text-xs font-bold text-zinc-800 flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>Date</span>
              </label>
              <input
                id="map-filter-date"
                type="date"
                min={todayDate || undefined}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="map-filter-time"
                className="text-xs font-bold text-zinc-800 flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>Time Slot</span>
              </label>
              <select
                id="map-filter-time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-semibold"
              >
                {RESERVATION_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="map-filter-guests"
                className="text-xs font-bold text-zinc-800 flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>Number of Guests</span>
              </label>
              <input
                id="map-filter-guests"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-semibold"
              />
            </div>
          </div>

          {/* Interactive 18-Table Floor Plan */}
          <SanJoseFloorMap
            tables={floorState.tables}
            selectedTableId={selectedTableId}
            onSelectTable={(tbl) => setSelectedTableId(tbl.id)}
            loading={floorState.loading}
            guestCount={numericGuests}
            isLargeParty={floorState.isLargeParty}
            selectedDate={selectedDate}
            selectedTimeLabel={selectedTime}
          />

          {/* "What would you like at Table X?" Interactive Panel */}
          <TableDiningActionPanel
            selectedTable={selectedTable}
            diningMode={diningMode}
            onChangeDiningMode={setDiningMode}
            samgyupSet={samgyupSet}
            onChangeSamgyupSet={setSamgyupSet}
            unliPackage={unliPackage}
            onChangeUnliPackage={setUnliPackage}
            selectedDishNames={selectedDishNames}
            onToggleDishName={handleToggleDish}
            onProceedAction={selectedTable ? handleProceedReservation : undefined}
            proceedLabel={
              selectedTable
                ? `Continue Reservation for ${selectedTable.label}`
                : undefined
            }
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-zinc-200 text-xs text-zinc-600">
            <span>
              Booking for <strong>Sibalom Branch</strong>? Standard seat reservations are open there too.
            </span>
            <button
              type="button"
              onClick={() => openReservationModal("sibalom")}
              className="inline-flex items-center gap-1.5 font-extrabold text-pak-black hover:text-amber-700 transition-colors cursor-pointer min-h-[38px]"
            >
              <span>Reserve for Sibalom Branch</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
