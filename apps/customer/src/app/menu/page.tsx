"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Phone } from "lucide-react";
import MenuSection from "@/components/menu/MenuSection";
import { useCart } from "@/context/CartContext";
import { STORE_INFO } from "@/data/storeData";

export default function FullMenuPage() {
  const { openScanModal } = useCart();

  return (
    <div className="min-h-screen bg-pak-cream">
      {/* Compact Menu Banner */}
      <div className="bg-pak-black text-white py-8 sm:py-10 border-b border-zinc-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-food-pattern opacity-40 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-pak-yellow transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="font-display font-black text-2xl sm:text-4xl text-white tracking-tight">
              Digital Menu &amp; Online Ordering
            </h1>
            <p className="text-zinc-300 text-xs sm:text-sm max-w-xl">
              Search dishes, pick signature chicken glazes, and order via Antique delivery riders or book dine-in seats.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openScanModal(0)}
              className="inline-flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-pak-yellow font-extrabold text-xs px-4 py-2.5 rounded-xl border border-zinc-700 cursor-pointer transition-colors min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Original Menu Scans</span>
            </button>

            <a
              href={`tel:${STORE_INFO.contactNumber}`}
              className="inline-flex items-center gap-1.5 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-xs px-4 py-2.5 rounded-xl shadow cursor-pointer transition-transform active:scale-[0.98] min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Hotline: {STORE_INFO.contactNumber}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Menu Section Only */}
      <MenuSection />
    </div>
  );
}
