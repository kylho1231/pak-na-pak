"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Flame,
  ArrowRight,
  Sparkles,
  MapPin,
  Clock,
  Star,
  Bike,
  FileText,
  Utensils,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { STORE_INFO } from "@/data/storeData";
import { useCart } from "@/context/CartContext";
import { MENU_ITEMS } from "@pak-na-pak/shared";
import ThreeDTiltCard from "@/components/ui/ThreeDTiltCard";

interface ShowcaseDish {
  id: string;
  tag: string;
  title: string;
  description: string;
  price: number;
  origPrice: number;
  image: string;
  badge: string;
  recommendedGlazes: string[];
}

const SHOWCASE_DISHES: ShowcaseDish[] = [
  {
    id: "pak-meal",
    tag: "Top Solo Seller",
    title: "Full Pak Meal",
    description: "2 pcs Crispy Fried Chicken + Savory Spaghetti + Hot Steamed Rice",
    price: 99,
    origPrice: 129,
    image: "/dishes/full-pak-meal-spaghetti.jpg",
    badge: "₱99 Hit",
    recommendedGlazes: ["Garlic Parmesan", "Spicy Buffalo", "Honey Glazed"],
  },
  {
    id: "fried-chicken-chao-fan",
    tag: "Wok-Tossed Hit",
    title: "Fried Chicken Chao Fan",
    description: "Wok-fried seasoned rice topped with golden crispy glazed chicken fillet",
    price: 99,
    origPrice: 119,
    image: "/dishes/fried-chicken-chao-fan.jpg",
    badge: "New Hit",
    recommendedGlazes: ["Teriyaki", "Salted Egg", "Korean BBQ"],
  },
  {
    id: "wings-10pcs",
    tag: "Barkada Favorite",
    title: "10 pcs Crispy Wings Box",
    description: "Crispy chicken wings glazed to perfection in up to 2 secret house sauces",
    price: 299,
    origPrice: 349,
    image: "/dishes/chicken-bundle-wings.jpg",
    badge: "Barkada Feast",
    recommendedGlazes: ["Spicy Buffalo", "Garlic Parmesan", "Chili Cheese"],
  },
];

export default function HeroSection() {
  const { openScanModal, openDeliveryModal, openCustomizer } = useCart();
  const [selectedDishIndex, setSelectedDishIndex] = useState(0);

  const activeDish = SHOWCASE_DISHES[selectedDishIndex];

  const handleOrderShowcaseDish = (initialFlavor?: string) => {
    const menuItem = MENU_ITEMS.find((m) => m.id === activeDish.id) || MENU_ITEMS[0];
    openCustomizer(menuItem, initialFlavor ? { flavor: initialFlavor } : undefined);
  };

  return (
    <section className="relative bg-pak-black text-white overflow-x-clip pt-8 pb-16 lg:py-20 border-b border-zinc-800 w-full max-w-full">
      {/* Background Glows and Food Pattern */}
      <div className="absolute inset-0 bg-food-pattern opacity-60 pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-pak-yellow/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Text Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Location & Status Tag */}
            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 bg-zinc-900/90 border border-pak-yellow/30 px-3.5 py-1.5 rounded-full text-xs font-bold text-zinc-200 shadow-sm backdrop-blur-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="text-pak-yellow">Now Serving in San Jose &amp; Sibalom, Antique</span>
              <span className="text-zinc-600 hidden xs:inline">•</span>
              <span className="text-zinc-400">Dine-In, Take-Out &amp; Pabili Delivery</span>
            </div>

            {/* Main Punchy Headlines */}
            <div className="space-y-2">
              <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl xl:text-7xl tracking-tight leading-[1.05] text-white">
                SULIT SA SARAP. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pak-yellow via-amber-300 to-yellow-200 drop-shadow-xs">
                  BUSOG KA.
                </span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-zinc-300 font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed pt-2">
                Crispy fried chicken in 12 signature glazes, wok-tossed chao fan, sizzling hot plates, barkada take-out bundles, and all-you-can-eat samgyupsal grill.
              </p>
            </div>

            {/* Quick Value Pillars with Lucide SVG Icons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1 text-xs sm:text-sm font-bold">
              <span className="bg-zinc-900/95 text-pak-yellow border border-zinc-800 px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-xs">
                <Flame className="w-4 h-4 fill-pak-yellow" />
                <span>₱99 Sulit Combos</span>
              </span>
              <span className="bg-zinc-900/95 text-zinc-100 border border-zinc-800 px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-xs">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>12 Signature Glazes</span>
              </span>
              <span className="bg-zinc-900/95 text-zinc-100 border border-zinc-800 px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-xs">
                <Utensils className="w-4 h-4 text-pak-yellow" />
                <span>Unli Feasts from ₱239</span>
              </span>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                href="#menu"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-base px-8 py-4 rounded-2xl shadow-xl shadow-pak-yellow/25 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer min-h-[48px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
              >
                <span>View Full Menu</span>
                <ArrowRight className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => openDeliveryModal()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-zinc-900 hover:bg-zinc-800 text-white font-extrabold text-base px-7 py-4 rounded-2xl border border-zinc-700 hover:border-pak-yellow transition-all duration-200 cursor-pointer min-h-[48px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
              >
                <Bike className="w-5 h-5 text-pak-yellow stroke-[2.4]" aria-hidden="true" />
                <span>Order via Delivery Riders</span>
              </button>

              <button
                type="button"
                onClick={() => openScanModal(0)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-bold text-zinc-200 hover:text-pak-yellow py-3 px-4 rounded-xl hover:bg-zinc-900 transition-colors cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
              >
                <FileText className="w-4 h-4 text-pak-yellow" aria-hidden="true" />
                <span>Original Menu Scans</span>
              </button>
            </div>

            {/* Social Proof Strip */}
            <div className="pt-4 border-t border-zinc-800/80 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-zinc-400">
              <div className="flex items-center gap-1 text-pak-yellow">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-pak-yellow text-pak-yellow" />
                ))}
                <span className="font-extrabold text-white ml-1">4.9/5</span>
                <span className="text-zinc-400">Antique Barkada Rating</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-pak-yellow" />
                <span>San Jose de Buenavista, Antique</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-pak-yellow" />
                <span>Open 10:00 AM - 9:00 PM Daily</span>
              </div>
            </div>
          </div>

          {/* Right Visual Showcase (5 cols) with 3D Motion */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <ThreeDTiltCard maxRotation={8} glareEffect={true} scaleOnHover={1.01}>
                {/* Outer Golden Border Card */}
                <div className="relative rounded-3xl p-2 sm:p-2.5 bg-gradient-to-b from-pak-yellow via-amber-400 to-amber-600 shadow-2xl shadow-pak-yellow/20">
                <div className="relative rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 aspect-[4/4.8]">
                  <Image
                    src={activeDish.image}
                    alt={activeDish.title}
                    fill
                    priority
                    fetchPriority="high"
                    className="object-cover transition-opacity duration-300"
                    sizes="(max-width: 1024px) 100vw, 520px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />

                  {/* Top Floating Badges */}
                  <div className="absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 flex flex-wrap items-center justify-between gap-1.5 z-10">
                    <span className="bg-pak-yellow text-pak-black font-extrabold text-[10px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-lg">
                      <Flame className="w-3.5 h-3.5 fill-pak-black" />
                      Antique’s #1 Fried Chicken
                    </span>
                    <span className="bg-black/75 backdrop-blur-xs text-white text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full border border-zinc-700">
                      {activeDish.badge}
                    </span>
                  </div>

                  {/* Interactive Dish Switcher Tabs */}
                  <div className="absolute top-14 left-3 sm:left-4 right-3 sm:right-4 flex items-center gap-1.5 z-10 overflow-x-auto no-scrollbar py-0.5">
                    {SHOWCASE_DISHES.map((dish, idx) => {
                      const isActive = idx === selectedDishIndex;
                      return (
                        <button
                          key={dish.id}
                          type="button"
                          onClick={() => setSelectedDishIndex(idx)}
                          className={`text-[10px] sm:text-xs font-extrabold px-2.5 py-1 rounded-lg backdrop-blur-md transition-all duration-150 cursor-pointer border whitespace-nowrap ${
                            isActive
                              ? "bg-pak-yellow text-pak-black border-pak-yellow shadow-md"
                              : "bg-black/60 text-zinc-300 border-zinc-700 hover:bg-black/80 hover:text-white"
                          }`}
                        >
                          {dish.title}
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Dish Showcase Overlay */}
                  <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-zinc-950/90 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-zinc-700/80 z-10">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-pak-yellow flex items-center gap-1">
                          <Sparkles className="w-3 h-3 fill-pak-yellow" />
                          {activeDish.tag}
                        </span>
                        <h2 className="font-display font-black text-lg sm:text-xl text-white leading-tight">
                          {activeDish.title}
                        </h2>
                        <p className="text-xs text-zinc-300 leading-snug line-clamp-1 mt-0.5">
                          {activeDish.description}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs text-zinc-400 block line-through">
                          ₱{activeDish.origPrice}
                        </span>
                        <span className="font-display font-black text-2xl text-pak-yellow leading-tight">
                          ₱{activeDish.price}
                        </span>
                      </div>
                    </div>

                    {/* Glaze Recommendations & Direct Order Button */}
                    <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-zinc-300 font-semibold hidden xs:inline">Glazes:</span>
                        {activeDish.recommendedGlazes.map((glaze) => (
                          <button
                            key={glaze}
                            type="button"
                            onClick={() => handleOrderShowcaseDish(glaze)}
                            title={`Order ${activeDish.title} with ${glaze}`}
                            className="text-[10px] bg-zinc-800 hover:bg-amber-400 text-amber-300 hover:text-pak-black font-bold px-2 py-1 rounded border border-zinc-700 hover:border-amber-300 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                          >
                            {glaze}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOrderShowcaseDish()}
                        className="inline-flex items-center gap-1 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-black text-xs px-3.5 py-2 rounded-xl transition-transform active:scale-[0.98] cursor-pointer shadow-sm ml-auto min-h-[40px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <span>Customize &amp; Order</span>
                        <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </ThreeDTiltCard>

              {/* Floating Highlight Sticker: 12 Flavors */}
              <div className="absolute -bottom-4 left-2 sm:-bottom-5 sm:-left-6 bg-white text-pak-black p-2.5 sm:p-3.5 rounded-2xl shadow-xl border-2 border-pak-yellow flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-pak-yellow flex items-center justify-center font-black text-pak-black text-base sm:text-lg shrink-0">
                  12
                </div>
                <div>
                  <span className="font-display font-black text-xs sm:text-sm block leading-tight text-zinc-900">
                    Signature Glazes
                  </span>
                  <span className="text-[10px] text-zinc-500 font-semibold">
                    Garlic Parm, Buffalo, Teriyaki...
                  </span>
                </div>
              </div>

              {/* Floating Highlight Sticker: Chao Fan & Samgyup */}
              <div className="absolute -top-3 right-2 sm:-top-4 sm:-right-5 bg-pak-yellow text-pak-black font-extrabold text-[11px] sm:text-xs px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl shadow-xl border border-black/20 flex items-center gap-1.5 rotate-2">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-pak-black shrink-0" />
                <span>Chao Fan + Samgyup Grill</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}