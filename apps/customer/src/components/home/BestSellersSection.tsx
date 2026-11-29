"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion, type Variants } from "framer-motion";
import {
  Flame,
  Bike,
  Sparkles,
  ArrowRight,
  Award,
  SlidersHorizontal,
  LayoutGrid,
  Calendar,
} from "lucide-react";
import {
  isUnlimitedItem,
  resolveSamgyupSetCode,
  resolveUnliPakCode,
} from "@pak-na-pak/shared";
import type { MenuItem } from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { useLiveMenuItems } from "@/lib/useLiveMenuItems";
import { SUGO_PACKAGING_FEE } from "@/data/storeData";
import FeaturedMenuCarousel from "@/components/menu/FeaturedMenuCarousel";
import ThreeDTiltCard from "@/components/ui/ThreeDTiltCard";
import { ScrollReveal } from "@/components/ui/ScrollMotion";

const RANK_BADGES = [
  "#1 Most Ordered",
  "#2 Barkada Favorite",
  "#3 Crispy Solo Hit",
  "#4 Sizzling Hit",
  "#5 Korean Grill Feast",
  "#6 Loaded Cheesy Hit",
];

const SPRING_TRANSITION = {
  type: "spring",
  stiffness: 320,
  damping: 28,
} as const;

const gridContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const gridCardVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_TRANSITION,
  },
};

const FEATURED_BEST_SELLER_IDS = [
  "full-pak-meal",
  "bundle-10pcs-chicken",
  "siomai-chao-fan",
  "sizzling-sisig",
  "samgyup-set-b",
  "loaded-cheesy-fries",
] as const;

export default function BestSellersSection() {
  const { openCustomizer, openDeliveryModal, openReservationModal } = useCart();
  const liveMenuItems = useLiveMenuItems();
  const [viewMode, setViewMode] = useState<"carousel" | "grid">("carousel");
  const shouldReduceMotion = useReducedMotion();

  // Preserve curated rank order matching RANK_BADGES (#1-#6), falling back cleanly if an item ID is absent.
  const curatedBestSellers = FEATURED_BEST_SELLER_IDS.map((id) =>
    liveMenuItems.find((item) => item.id === id)
  ).filter((item): item is MenuItem => Boolean(item));
  const bestSellers =
    curatedBestSellers.length >= 6
      ? curatedBestSellers
      : [
          ...curatedBestSellers,
          ...liveMenuItems.filter(
            (item) =>
              item.isBestSeller &&
              !curatedBestSellers.some((selected) => selected.id === item.id)
          ),
        ].slice(0, 6);

  const handleItemClick = (item: MenuItem) => {
    if (item.category === "samgyupsal") {
      openReservationModal(
        "san-jose",
        "Unlimited Samgyupsal Grill",
        resolveSamgyupSetCode(item.id)
      );
      return;
    }

    if (isUnlimitedItem(item)) {
      openReservationModal(
        "san-jose",
        "Unlimited Chicken & Rice",
        undefined,
        resolveUnliPakCode(item.id)
      );
      return;
    }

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
    <section id="bestsellers" className="py-16 sm:py-20 bg-pak-cream relative w-full max-w-full overflow-x-clip border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Section Header */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 text-center md:text-left">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-200/80 px-3.5 py-1.5 rounded-full mb-2 shadow-2xs">
                <Flame className="w-3.5 h-3.5 fill-amber-700 text-amber-700" aria-hidden="true" />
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
              {/* Animated View Mode Switcher with Framer Motion layoutId */}
              <div role="tablist" aria-label="Featured display mode" className="inline-flex bg-zinc-200/90 p-1.5 rounded-2xl border border-zinc-300/80 shadow-inner relative">
                <button
                  type="button"
                  role="tab"
                  onClick={() => setViewMode("carousel")}
                  className={`relative px-4 py-2 rounded-xl text-xs font-black transition-colors cursor-pointer min-h-[44px] flex items-center gap-1.5 z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                    viewMode === "carousel" ? "text-white" : "text-zinc-700 hover:text-black"
                  }`}
                  aria-selected={viewMode === "carousel"}
                >
                  {viewMode === "carousel" && (
                    <motion.div
                      layoutId="activeViewTab"
                      className="absolute inset-0 bg-pak-black rounded-xl shadow-md z-[-1]"
                      transition={shouldReduceMotion ? { duration: 0 } : SPRING_TRANSITION}
                    />
                  )}
                  <Sparkles
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 ${
                      viewMode === "carousel" ? "text-pak-yellow fill-pak-yellow" : "text-zinc-600"
                    }`}
                  />
                  <span>3D Carousel</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  onClick={() => setViewMode("grid")}
                  className={`relative px-4 py-2 rounded-xl text-xs font-black transition-colors cursor-pointer min-h-[44px] flex items-center gap-1.5 z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                    viewMode === "grid" ? "text-white" : "text-zinc-700 hover:text-black"
                  }`}
                  aria-selected={viewMode === "grid"}
                >
                  {viewMode === "grid" && (
                    <motion.div
                      layoutId="activeViewTab"
                      className="absolute inset-0 bg-pak-black rounded-xl shadow-md z-[-1]"
                      transition={shouldReduceMotion ? { duration: 0 } : SPRING_TRANSITION}
                    />
                  )}
                  <LayoutGrid
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 ${
                      viewMode === "grid" ? "text-pak-yellow" : "text-zinc-600"
                    }`}
                  />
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
        </ScrollReveal>

        {/* View Mode 1: 3D Carousel View */}
        <AnimatePresence mode="wait">
          {viewMode === "carousel" ? (
            <motion.div
              key="carousel-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRING_TRANSITION}
            >
              <FeaturedMenuCarousel />
            </motion.div>
          ) : (
            /* View Mode 2: Staggered Grid Cards with 3D Tilt */
            <motion.div
              key="grid-view"
              variants={gridContainerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            >
              {bestSellers.map((item, index) => {
                const isSamgyupsal = item.category === "samgyupsal";
                const isUnliChicken = !isSamgyupsal && isUnlimitedItem(item);
                const isSeatReservationOnly = isSamgyupsal || isUnliChicken;
                const isCustomizable =
                  !isSeatReservationOnly &&
                  (Boolean(item.hasFlavorSelection) ||
                    Boolean(item.hasPastaSelection) ||
                    Boolean(item.sauceOptions && item.sauceOptions.length > 0));

                return (
                  <motion.div key={item.id} variants={gridCardVariants} className="h-full">
                    <ThreeDTiltCard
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
                              className="object-cover group-hover:scale-105 group-hover:-translate-y-1 transition-transform duration-500 ease-out"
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

                            <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2 leading-relaxed font-medium">
                              {item.description}
                            </p>

                            {/* Inclusions or flavor tags */}
                            {item.hasFlavorSelection && (
                              <div className="pt-1">
                                <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-200">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                                  <span>Choice of 12 Glaze Flavors</span>
                                </span>
                              </div>
                            )}
                            {isSeatReservationOnly && (
                              <div className="pt-1">
                                <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-200">
                                  <Calendar className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                                  <span>
                                    {isSamgyupsal
                                      ? "Dine-In Only • Seat Reservation (Set A / B / C)"
                                      : "Dine-In Only • Seat Reservation (Unli Pak A / B / C)"}
                                  </span>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action Button with Sheen Sweep */}
                        <div className="p-5 sm:p-6 pt-0">
                          <motion.button
                            type="button"
                            onClick={() => handleItemClick(item)}
                            disabled={!item.inStock}
                            whileHover={shouldReduceMotion ? undefined : { scale: 1.01 }}
                            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                            className={`relative w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer min-h-[44px] overflow-hidden group shadow-md ${
                              item.inStock
                                ? "bg-pak-black hover:bg-zinc-800 text-white hover:text-pak-yellow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow focus-visible:ring-offset-2"
                                : "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                            }`}
                          >
                            {/* Animated Sheen Sweep */}
                            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />

                            {isSeatReservationOnly ? (
                              <Calendar className="w-4 h-4 text-pak-yellow shrink-0 group-hover:scale-110 transition-transform" aria-hidden="true" />
                            ) : isCustomizable ? (
                              <SlidersHorizontal className="w-4 h-4 text-pak-yellow shrink-0 group-hover:rotate-45 transition-transform" aria-hidden="true" />
                            ) : (
                              <Bike className="w-4 h-4 text-pak-yellow shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                            )}
                            <span className="truncate relative z-10">
                              {item.inStock
                                ? isSamgyupsal
                                  ? `Reserve Seats (${resolveSamgyupSetCode(item.id)}) • ₱${item.price}/hd`
                                  : isUnliChicken
                                  ? `Reserve Seats (${resolveUnliPakCode(item.id)}) • ₱${item.price}/hd`
                                  : isCustomizable
                                  ? "Select Glaze & Order via Rider"
                                  : `Order via Rider • ₱${item.price}`
                                : "Sold Out Today"}
                            </span>
                          </motion.button>
                        </div>
                      </div>
                    </ThreeDTiltCard>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}