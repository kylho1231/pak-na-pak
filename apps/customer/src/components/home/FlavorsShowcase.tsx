"use client";

import React, { useState } from "react";
import { Flame, Sparkles, Star, Utensils, Award, CheckCircle2, ChevronRight } from "lucide-react";
import { MENU_ITEMS } from "@pak-na-pak/shared";
import { CHICKEN_FLAVORS_LIST } from "@/data/storeData";
import { useCart } from "@/context/CartContext";
import { ScrollReveal } from "@/components/ui/ScrollMotion";

// Enrich flavors with heat levels and category profiles for fast-casual UI
interface FlavorProfile {
  heatLevel: 0 | 1 | 2 | 3;
  category: "cheesy" | "sweet" | "spicy" | "savory";
  pairingTip: string;
}

const FLAVOR_PROFILES: Record<string, FlavorProfile> = {
  "garlic-parm": {
    heatLevel: 0,
    category: "cheesy",
    pairingTip: "Pairs best with Full Pak Meal (Spaghetti) and Crispy Loaded Fries",
  },
  "spicy-garlic-parm": {
    heatLevel: 2,
    category: "spicy",
    pairingTip: "Pairs best with Hot Steamed Rice and Cold Lemonade Pitcher",
  },
  "spicy-buffalo": {
    heatLevel: 3,
    category: "spicy",
    pairingTip: "The ultimate wing flavor. Pairs best with Loaded Cheesy Fries & Beer/Soju",
  },
  "chili-cheese": {
    heatLevel: 2,
    category: "spicy",
    pairingTip: "Thick velvety cheese with a spicy kick. Great with Chao Fan special",
  },
  "cheddar-cheese": {
    heatLevel: 0,
    category: "cheesy",
    pairingTip: "Kid-friendly favorite. Rich golden cheddar glaze over crispy crunchy wings",
  },
  "honey-glazed": {
    heatLevel: 0,
    category: "sweet",
    pairingTip: "Glossy sweet caramelized honey. A crowd favorite for barkadas and family",
  },
  "teriyaki": {
    heatLevel: 0,
    category: "savory",
    pairingTip: "Japanese-style savory-sweet glaze with ginger and toasted sesame aroma",
  },
  "salted-egg": {
    heatLevel: 0,
    category: "cheesy",
    pairingTip: "Decadent creamy salted egg yolk infused with butter and aromatic curry leaves",
  },
  "barbeque": {
    heatLevel: 0,
    category: "savory",
    pairingTip: "Smoky sweet hickory BBQ sauce. Perfect with hot rice and coleslaw",
  },
  "korean-bbq": {
    heatLevel: 1,
    category: "savory",
    pairingTip: "Authentic Korean marinade with soy, garlic, and roasted sesame oil notes",
  },
  "classic-gravy": {
    heatLevel: 0,
    category: "savory",
    pairingTip: "Traditional rich peppered brown gravy brewed in-house daily",
  },
  "classic-orange-glazed": {
    heatLevel: 0,
    category: "sweet",
    pairingTip: "Fresh new release! Zesty, citrusy orange reduction for a crisp sweet finish",
  },
};

export default function FlavorsShowcase() {
  const [selectedFlavorId, setSelectedFlavorId] = useState("garlic-parm");
  const [filterCategory, setFilterCategory] = useState<"all" | "cheesy" | "sweet" | "spicy" | "savory">("all");
  const { openCustomizer } = useCart();

  const currentFlavor =
    CHICKEN_FLAVORS_LIST.find((f) => f.id === selectedFlavorId) || CHICKEN_FLAVORS_LIST[0];

  const currentProfile = FLAVOR_PROFILES[currentFlavor.id] || {
    heatLevel: 0,
    category: "savory",
    pairingTip: "Freshly glazed to order over hot golden crispy chicken",
  };

  const handleOrderWithFlavor = () => {
    const pakMeal = MENU_ITEMS.find((m) => m.id === "pak-meal") || MENU_ITEMS[0];
    openCustomizer(pakMeal, { flavor: currentFlavor.name });
  };

  const filteredFlavors = CHICKEN_FLAVORS_LIST.filter((f) => {
    if (filterCategory === "all") return true;
    const prof = FLAVOR_PROFILES[f.id];
    return prof && prof.category === filterCategory;
  });

  return (
    <section id="flavors" className="py-16 sm:py-20 bg-pak-black text-white relative overflow-x-clip border-y border-zinc-800 w-full max-w-full">
      {/* Background glow and subtle pattern */}
      <div className="absolute inset-0 bg-food-pattern opacity-40 pointer-events-none" />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none opacity-20 transition-all duration-500"
        style={{ backgroundColor: currentFlavor.colorHex }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Header */}
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-pak-yellow bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-full shadow-xs">
              <Sparkles className="w-3.5 h-3.5 fill-pak-yellow" />
              <span>Secret House Glazes</span>
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">
              12 Signature Chicken Glazes
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Every cut of Pak na Pak crispy fried chicken is freshly fried to golden crunch, then tossed and glazed to order in your favorite signature house sauce.
            </p>

            {/* Quick Flavor Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {(
                [
                  { id: "all", label: "All 12 Glazes" },
                  { id: "cheesy", label: "Cheesy & Creamy" },
                  { id: "sweet", label: "Sweet & Glazed" },
                  { id: "spicy", label: "Spicy Kicks" },
                  { id: "savory", label: "Smoky & Savory" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCategory(cat.id)}
                  aria-pressed={filterCategory === cat.id}
                  className={`text-xs font-extrabold px-3.5 py-2 rounded-xl border transition-all duration-150 cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
                    filterCategory === cat.id
                      ? "bg-pak-yellow text-pak-black border-pak-yellow shadow-md"
                      : "bg-zinc-900/90 text-zinc-200 border-zinc-800 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* 12 Flavor Grid Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3 mb-8">
          {filteredFlavors.map((flavor) => {
            const isSelected = selectedFlavorId === flavor.id;
            const profile = FLAVOR_PROFILES[flavor.id];
            const heat = profile ? profile.heatLevel : 0;

            return (
              <button
                type="button"
                key={flavor.id}
                onClick={() => setSelectedFlavorId(flavor.id)}
                aria-pressed={isSelected}
                className={`p-3 rounded-2xl text-left transition-all duration-200 cursor-pointer border flex flex-col justify-between min-h-[112px] relative group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white ${
                  isSelected
                    ? "bg-pak-yellow text-pak-black border-pak-yellow shadow-xl shadow-pak-yellow/20 scale-[1.03] ring-2 ring-pak-yellow"
                    : "bg-zinc-900/90 text-zinc-200 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  {/* Glowing color dot */}
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs"
                    style={{ backgroundColor: flavor.colorHex }}
                  />

                  {/* Heat indicator or badge */}
                  {heat > 0 ? (
                    <div className="flex items-center gap-0.5">
                      {[...Array(heat)].map((_, i) => (
                        <Flame
                          key={i}
                          className={`w-3 h-3 ${
                            isSelected ? "fill-rose-700 text-rose-700" : "fill-rose-500 text-rose-500"
                          }`}
                        />
                      ))}
                    </div>
                  ) : flavor.isNew ? (
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-white shadow-xs">
                      New
                    </span>
                  ) : flavor.isPopular ? (
                    <span
                      className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-xs ${
                        isSelected
                          ? "bg-pak-black text-pak-yellow"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      }`}
                    >
                      Top
                    </span>
                  ) : null}
                </div>

                <div>
                  <span
                    className={`font-display font-black text-xs sm:text-sm block leading-tight ${
                      isSelected ? "text-pak-black" : "text-white group-hover:text-pak-yellow"
                    }`}
                  >
                    {flavor.name}
                  </span>
                  <span
                    className={`text-[10px] block mt-0.5 truncate ${
                      isSelected ? "text-zinc-800 font-bold" : "text-zinc-400"
                    }`}
                  >
                    {flavor.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Flavor Focus Banner */}
        <ScrollReveal delay={0.05}>
          <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800/90 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
            {/* Subtle color highlight ribbon on the left edge */}
            <div
              className="absolute top-0 left-0 bottom-0 w-2.5"
              style={{ backgroundColor: currentFlavor.colorHex }}
            />

            <div className="space-y-2.5 text-center md:text-left pl-2 sm:pl-3">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <span className="text-pak-yellow font-display font-black text-2xl sm:text-3xl">
                  {currentFlavor.name}
                </span>

                {currentProfile.heatLevel > 0 && (
                  <span className="inline-flex items-center gap-1.5 bg-rose-950/80 text-rose-400 border border-rose-800 text-xs font-extrabold px-3 py-1 rounded-full">
                    <div className="flex items-center gap-0.5">
                      {[...Array(currentProfile.heatLevel)].map((_, i) => (
                        <Flame key={i} className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      ))}
                    </div>
                    <span>Level {currentProfile.heatLevel} Heat</span>
                  </span>
                )}

                {currentFlavor.isNew && (
                  <span className="inline-flex items-center gap-1 bg-emerald-950/80 text-emerald-400 border border-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">
                    <Award className="w-3.5 h-3.5" />
                    <span>New Glaze Recipe</span>
                  </span>
                )}

                {currentFlavor.isPopular && !currentFlavor.isNew && (
                  <span className="inline-flex items-center gap-1 bg-amber-950/80 text-amber-300 border border-amber-800 text-xs font-extrabold px-3 py-1 rounded-full">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>Antique Customer Favorite</span>
                  </span>
                )}
              </div>

              <p className="text-zinc-300 text-sm sm:text-base max-w-2xl leading-relaxed">
                {currentFlavor.description}
              </p>

              <div className="flex items-center justify-center md:justify-start gap-1.5 text-xs text-amber-300 font-semibold pt-0.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{currentProfile.pairingTip}</span>
              </div>
            </div>

            <div className="w-full md:w-auto flex flex-col sm:flex-row items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleOrderWithFlavor}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-black text-sm px-7 py-4 rounded-2xl shadow-xl shadow-pak-yellow/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer min-h-[48px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
              >
                <Utensils className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Order Pak Meal with {currentFlavor.name} (₱99)</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}