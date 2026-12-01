"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  Calendar,
  CheckCircle2,
  Flame,
  ArrowRight,
  Clock,
  Utensils,
} from "lucide-react";
import { CHICKEN_FLAVORS_LIST } from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { useLiveMenuItems } from "@/lib/useLiveMenuItems";
import MenuCard from "@/components/menu/MenuCard";
import { ScrollReveal } from "@/components/ui/ScrollMotion";

export default function UnlimitedShowcase() {
  const { openReservationModal } = useCart();
  const menuItems = useLiveMenuItems();
  const unlimitedItems = menuItems.filter((item) => item.category === "unlimited");

  return (
    <section
      id="unlimited"
      className="py-12 sm:py-16 bg-pak-black text-white relative overflow-x-clip w-full max-w-full min-h-[calc(100vh-140px)]"
    >
      <div className="absolute inset-0 bg-food-pattern opacity-35 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 w-full">
        {/* Header */}
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-pak-yellow text-pak-black font-black text-xs uppercase px-3.5 py-1.5 rounded-full shadow tracking-wide">
              <Sparkles className="w-3.5 h-3.5 fill-pak-black" aria-hidden="true" />
              <span>All-You-Can-Eat Chicken Feasts • Dine-In Seat Reservations</span>
            </div>

            <h1 className="font-display font-black text-3xl sm:text-5xl text-white tracking-tight leading-tight">
              Unlimited{" "}
              <span className="text-pak-yellow">Pak na Pak</span> Feasts
            </h1>
            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
              Eat-all-you-can crispy fried chicken tossed in all{" "}
              <strong className="text-white">12 signature glazes</strong> with unlimited
              steaming white rice. Pick your Unli Pak pass and reserve seats ahead so your table is ready.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                openReservationModal("san-jose", "Unlimited Chicken & Rice", undefined, "Unli Pak B")
              }
              className="min-h-[48px] inline-flex items-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-sm px-5 py-3 rounded-xl shadow-lg cursor-pointer transition-transform active:scale-[0.98] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
            >
              <Calendar className="w-4 h-4 stroke-[2.3]" aria-hidden="true" />
              <span>Reserve Unli Seats Now</span>
            </button>

            <Link
              href="/samgyupsal"
              className="min-h-[48px] inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-bold text-xs sm:text-sm px-4 py-3 rounded-xl border border-zinc-700 hover:border-pak-yellow transition-colors"
            >
              <Flame className="w-4 h-4 text-pak-yellow" aria-hidden="true" />
              <span>Looking for Samgyupsal?</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>

        {/* Unli Pak A, B, C Cards (Seat Reservations Only) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {unlimitedItems.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>

        {/* Highlights + Available 12 Signature Glazes Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 space-y-3">
            <h2 className="font-display font-black text-base sm:text-lg text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-pak-yellow" aria-hidden="true" />
              <span>Unlimited Dine-In Reminders</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-pak-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <span>Strictly Dine-In seat reservations only (minimum sharing rules &amp; no leftovers).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-pak-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <span>Includes Unlimited Crispy Chicken in any mix of our 12 glazes + Unlimited Rice.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-pak-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <span>Pick Unli Pak B for Unlimited Spaghetti/Carbonara, or Unli Pak C with Bottomless Iced Tea.</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7 bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 space-y-3">
            <h2 className="font-display font-black text-base sm:text-lg text-white flex items-center gap-2">
              <Utensils className="w-4 h-4 text-pak-yellow" aria-hidden="true" />
              <span>12 Signature Chicken Glazes Included</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {CHICKEN_FLAVORS_LIST.map((flavor) => (
                <span
                  key={flavor.id}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-zinc-950 border border-zinc-800 text-zinc-200"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: flavor.colorHex }}
                  />
                  <span>{flavor.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
