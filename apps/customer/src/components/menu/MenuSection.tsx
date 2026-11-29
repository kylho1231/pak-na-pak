"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Search,
  Flame,
  FileText,
  Utensils,
  Sparkles,
  ShoppingBag,
  SlidersHorizontal,
  X,
  Layers,
  Infinity as InfinityIcon,
  RotateCcw,
} from "lucide-react";
import { MENU_CATEGORIES } from "@pak-na-pak/shared";
import type { MenuCategoryId, MenuItem } from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { useLiveMenuItems } from "@/lib/useLiveMenuItems";
import MenuCard from "./MenuCard";
import { ScrollReveal } from "@/components/ui/ScrollMotion";

interface QuickFilter {
  id: "all" | "under-100" | "unli" | "bundles";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_FILTERS: QuickFilter[] = [
  { id: "all", label: "All Items", icon: Layers },
  { id: "under-100", label: "₱99 Sulit Zone", icon: Flame },
  { id: "unli", label: "Unlimited Feasts", icon: InfinityIcon },
  { id: "bundles", label: "Barkada Bundles", icon: ShoppingBag },
];

export default function MenuSection() {
  const { openScanModal } = useCart();
  const menuItems = useLiveMenuItems();

  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceFilter, setPriceFilter] = useState<"all" | "under-100" | "unli" | "bundles">("all");
  const shouldReduceMotion = useReducedMotion();

  // Calculate count of items per category for category badges
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: menuItems.length };
    menuItems.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
      if (item.isBestSeller) {
        counts["best-sellers"] = (counts["best-sellers"] || 0) + 1;
      }
    });
    return counts;
  }, [menuItems]);

  // Filter items
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Category filter
      if (activeCategory === "best-sellers" && !item.isBestSeller) {
        return false;
      } else if (
        activeCategory !== "all" &&
        activeCategory !== "best-sellers" &&
        item.category !== activeCategory
      ) {
        return false;
      }

      // Quick filter
      if (priceFilter === "under-100" && item.price > 99) {
        return false;
      }
      if (priceFilter === "unli" && item.category !== "unlimited" && item.category !== "samgyupsal") {
        return false;
      }
      if (priceFilter === "bundles" && item.category !== "takeout-bundles") {
        return false;
      }

      // Text search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesCat = item.category.toLowerCase().includes(query);
        return matchesName || matchesDesc || matchesCat;
      }

      return true;
    });
  }, [menuItems, activeCategory, searchQuery, priceFilter]);

  const handleResetFilters = () => {
    setActiveCategory("all");
    setSearchQuery("");
    setPriceFilter("all");
  };

  return (
    <section id="menu" className="py-16 sm:py-20 bg-zinc-50 border-t border-zinc-200 w-full max-w-full overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Section Header */}
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-pak-black bg-pak-yellow px-3.5 py-1.5 rounded-full shadow-xs">
              <Utensils className="w-3.5 h-3.5 fill-pak-black" aria-hidden="true" />
              <span>Official Restaurant Menu</span>
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-pak-black tracking-tight">
              Explore the Pak na Pak Menu
            </h2>
            <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
              Every dish is freshly prepared with our signature seasonings, glazes, and generous portions made for Filipino food lovers.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => openScanModal(0)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 hover:bg-amber-200/90 px-4 py-2 rounded-full border border-amber-300 transition-colors cursor-pointer shadow-2xs min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tap here to view photos of the original printed menu</span>
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Search & Quick Filter Controls */}
        <div className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search menu items"
              placeholder="Search chicken, chao fan, fries, sisig..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs sm:text-sm pl-10 pr-11 py-2.5 rounded-2xl border border-zinc-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow focus:border-pak-yellow shadow-2xs text-zinc-900 placeholder:text-zinc-500 transition-all min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                aria-label="Clear search query"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Quick Filter Pills (Using Lucide SVG Icons, Zero Emojis) */}
          <div className="flex items-center gap-2 overflow-x-auto w-full min-w-0 max-w-full pb-1 md:pb-0 no-scrollbar">
            <span className="text-xs font-bold text-zinc-600 hidden sm:inline shrink-0">Filter:</span>
            {QUICK_FILTERS.map((p) => {
              const Icon = p.icon;
              const isActive = priceFilter === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriceFilter(p.id)}
                  aria-pressed={isActive}
                  className={`relative inline-flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-xl border whitespace-nowrap transition-colors cursor-pointer min-h-[44px] z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
                    isActive
                      ? "text-white border-pak-black shadow-sm font-black"
                      : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100 hover:text-black"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeQuickFilterPill"
                      className="absolute inset-0 bg-pak-black rounded-xl shadow-sm z-[-1]"
                      transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 28 }}
                    />
                  )}
                  <Icon
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-pak-yellow" : "text-zinc-600"
                    }`}
                  />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Category Navigation Bar */}
        <div className="sticky top-[76px] z-20 bg-zinc-50/95 backdrop-blur-md py-3 -mx-4 px-4 sm:mx-0 sm:px-0 mb-8 border-y border-zinc-200/80 w-[calc(100%+2rem)] sm:w-full max-w-[calc(100%+2rem)] sm:max-w-full overflow-x-clip">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth w-full min-w-0 max-w-full">
            {MENU_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setSearchQuery("");
                  }}
                  aria-pressed={isActive}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors cursor-pointer shrink-0 min-h-[44px] z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                    isActive
                      ? "text-pak-black font-black"
                      : "bg-white text-zinc-700 hover:text-pak-black hover:bg-zinc-100 border border-zinc-200 shadow-2xs"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeCategoryPill"
                      className="absolute inset-0 bg-pak-yellow rounded-xl shadow-md z-[-1] ring-2 ring-pak-yellow/50"
                      transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 30 }}
                    />
                  )}
                  <span>{cat.label}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                        isActive
                          ? "bg-pak-black text-pak-yellow"
                          : "bg-zinc-100 text-zinc-700"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                  {cat.bannerBadge && (
                    <span
                      className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-2xs ${
                        isActive
                          ? "bg-pak-black text-pak-yellow"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {cat.bannerBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Counter & Active Category info */}
        <div className="flex items-center justify-between mb-6 text-xs text-zinc-600 font-semibold">
          <span>
            Showing <strong className="text-zinc-900 font-black">{filteredItems.length}</strong> items
            {activeCategory !== "all" && ` in ${MENU_CATEGORIES.find((c) => c.id === activeCategory)?.label}`}
          </span>

          {(searchQuery || priceFilter !== "all" || activeCategory !== "all") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-amber-700 font-extrabold hover:text-amber-800 cursor-pointer transition-colors p-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Menu Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-zinc-200 max-w-md mx-auto my-6 space-y-4 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 flex items-center justify-center text-zinc-400 mx-auto">
              <Search className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-black text-lg text-zinc-900">
                No matching meals found
              </h3>
              <p className="text-xs text-zinc-500">
                Try searching with different keywords like &apos;chicken&apos;, &apos;pasta&apos;, &apos;sisig&apos;, or reset your filters.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-xs min-h-[44px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Show All Menu Items</span>
            </button>
          </div>
        ) : (
          <motion.div
            layout={!shouldReduceMotion}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout={!shouldReduceMotion}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.22, ease: "easeOut" }
                  }
                >
                  <MenuCard item={item} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}