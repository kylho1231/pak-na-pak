"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Flame,
  Bike,
  Sparkles,
  ArrowRight,
  Award,
  SlidersHorizontal,
  LayoutGrid,
  Layers,
} from "lucide-react";
import { MENU_ITEMS } from "@pak-na-pak/shared";
import type { MenuItem } from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { SUGO_PACKAGING_FEE } from "@/data/storeData";
import FeaturedMenuCarousel from "@/components/menu/FeaturedMenuCarousel";
import ThreeDTiltCard from "@/components/ui/ThreeDTiltCard";

const RANK_BADGES = [
  "#1 Most Ordered",
  "#2 Barkada Favorite",
  "#3 Crispy Solo Hit",
  "#4 Sizzling Hit",
  "#5 Korean Grill Feast",
  "#6 Loaded Cheesy Hit",
];

export default function BestSellersSection() {
  const { openCustomizer, openDeliveryModal } = useCart();
  const [viewMode, setViewMode] = useState<"carousel" | "grid">("carousel");

  // Get best sellers
  const bestSellers = MENU_ITEMS.filter((item) => item.isBestSeller).slice(0, 6);

  const handleItemClick = (item: MenuItem) => {
    if (
      item.hasFlavorSelection ||
      item.hasPastaSelection ||
      (item.sauceOptions && item.sauceOptions.length > 0)
    ) {
      openCustomizer(item);
    } else {
      openDeliveryModal({
        items: [
          {
            name: item.name,
            price: item.price,
            quantity: 1,
            details: item.portion,
          },
        ],
        total: item.price,
        packagingFee: SUGO_PACKAGING_FEE,
      });
    }
  };

  return (
    <section id="bestsellers" className="py-16 sm:py-20 bg-pak-cream relative w-full max-w-full overflow-hidden border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 text-center md:text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-200/80 px-3.5 py-1.5 rounded-full mb-2 shadow-2xs">
              <Flame className="w-3.5 h-3.5 fill-amber-700 text-amber-700" />
              <span>Antique’s Top Picks</span>
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-pak-black tracking-tight">
              Best Sellers &amp; Crowd Favorites
            </h2>
            <p className="text-zinc-600 font-medium text-sm sm:text-base mt-1.5 max-w-xl">
              From our famous ₱99 crispy fried chicken combos to sizzling hot plates and unli samgyupsal sets.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* View Mode Toggle: 3D Carousel vs Grid */}
            <div className="inline-flex bg-zinc-200/90 p-1 rounded-2xl border border-zinc-300/80 shadow-inner">
              <button
                type="button"
                onClick={() => setViewMode("carousel")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer min-h-[40px] ${
                  viewMode === "carousel"
                    ? "bg-pak-black text-white shadow-md scale-[1.02]"
                    : "text-zinc-700 hover:text-black hover:bg-zinc-300/60"
                }`}
                aria-pressed={viewMode === "carousel"}
              >
                <Sparkles className="w-3.5 h-3.5 text-pak-yellow" />
                <span>3D Carousel</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer min-h-[40px] ${
                  viewMode === "grid"
                    ? "bg-pak-black text-white shadow-md scale-[1.02]"
                    : "text-zinc-700 hover:text-black hover:bg-zinc-300/60"
                }`}
                aria-pressed={viewMode === "grid"}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-zinc-400" />
                <span>Grid View</span>
              </button>
            </div>

            <Link
              href="#menu"
              className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold text-pak-black hover:text-amber-700 transition-colors group cursor-pointer p-2 whitespace-nowrap"
            >
              <span>Full Menu (40+)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
            </Link>
          </div>
        </div>

        {/* View Mode 1: 3D Carousel View */}
        {viewMode === "carousel" ? (
          <div className="animate-fadeIn">
            <FeaturedMenuCarousel />
          </div>
        ) : (
          /* View Mode 2: 6 Grid Cards with 3D Tilt */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 animate-fadeIn">
            {bestSellers.map((item, index) => {
              const isCustomizable =
                Boolean(item.hasFlavorSelection) ||
                Boolean(item.hasPastaSelection) ||
                Boolean(item.sauceOptions && item.sauceOptions.length > 0);

              return (
                <ThreeDTiltCard
                  key={item.id}
                  maxRotation={7}
                  scaleOnHover={1.02}
                  className="h-full"
                >
                  <div className="group bg-white rounded-3xl overflow-hidden border border-zinc-200 shadow-md hover:shadow-2xl transition-all duration-300 flex flex-col justify-between h-full">
                    <div>
                      {/* Image & Badges Container */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-80" />

                        {/* Rank Badge */}
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="bg-pak-black/90 backdrop-blur-xs text-pak-yellow font-black text-[11px] uppercase tracking-wider px-3 py-1 rounded-full shadow-md flex items-center gap-1 border border-pak-yellow/40">
                            <Award className="w-3.5 h-3.5 text-pak-yellow" />
                            <span>{RANK_BADGES[index] || `#${index + 1} Best Seller`}</span>
                          </span>
                        </div>

                        {/* Portion tag */}
                        {item.portion && (
                          <span className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-lg border border-white/10">
                            {item.portion}
                          </span>
                        )}
                      </div>

                      {/* Card Content */}
                      <div className="p-5 sm:p-6 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display font-black text-xl text-pak-black leading-snug group-hover:text-amber-700 transition-colors">
                            {item.name}
                          </h3>
                          <div className="text-right shrink-0">
                            <span className="font-display font-black text-2xl text-pak-black">
                              ₱{item.price}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>

                        {/* Inclusions or flavor tags */}
                        {item.hasFlavorSelection && (
                          <div className="pt-1">
                            <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-200">
                              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                              <span>Choice of 12 Glaze Flavors</span>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="p-5 sm:p-6 pt-0">
                      <button
                        type="button"
                        onClick={() => handleItemClick(item)}
                        disabled={!item.inStock}
                        className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all duration-150 cursor-pointer min-h-[44px] ${
                          item.inStock
                            ? "bg-pak-black hover:bg-zinc-850 text-white hover:text-pak-yellow shadow-md active:scale-98 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                            : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
                        }`}
                      >
                        {isCustomizable ? (
                          <SlidersHorizontal className="w-4 h-4 text-pak-yellow shrink-0" />
                        ) : (
                          <Bike className="w-4 h-4 text-pak-yellow shrink-0" />
                        )}
                        <span className="truncate">
                          {item.inStock
                            ? isCustomizable
                              ? "Select Glaze & Order via Rider"
                              : `Order via Rider • ₱${item.price}`
                            : "Sold Out Today"}
                        </span>
                      </button>
                    </div>
                  </div>
                </ThreeDTiltCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}