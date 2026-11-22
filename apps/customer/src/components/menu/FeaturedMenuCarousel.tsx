"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  Bike,
  SlidersHorizontal,
  Play,
  Pause,
  Award,
  Utensils,
} from "lucide-react";
import { MENU_ITEMS } from "@pak-na-pak/shared";
import type { MenuItem } from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { SUGO_PACKAGING_FEE } from "@/data/storeData";
import ThreeDTiltCard from "@/components/ui/ThreeDTiltCard";

// Select signature items that represent Pak na Pak's top categories
const FEATURED_CAROUSEL_IDS = [
  "pak-meal",
  "fried-chicken-chao-fan",
  "wings-10pcs",
  "sizzling-sisig",
  "samgyup-set-b",
  "cheesy-fries",
  "chicken-burger",
  "shanghai-chao-fan",
];

export default function FeaturedMenuCarousel() {
  const { openCustomizer, openDeliveryModal } = useCart();
  const carouselItems: MenuItem[] = FEATURED_CAROUSEL_IDS.map((id) => {
    return (
      MENU_ITEMS.find((m) => m.id === id) || {
        id,
        name: "Signature Meal",
        category: "ala-carte",
        price: 99,
        image: "/dishes/full-pak-meal-spaghetti.jpg",
        description: "Freshly prepared signature favorite at Pak na Pak Antique.",
        inStock: true,
      }
    );
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Touch & Drag state
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchDeltaX, setTouchDeltaX] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    if (mq.matches) setIsPlaying(false);

    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const totalSlides = carouselItems.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Autoplay timer with pause on hover, focus, or reduced motion (UI/UX Pro Max Result 3)
  useEffect(() => {
    if (!isPlaying || isHovered || isFocused || prefersReducedMotion) {
      return;
    }

    const interval = setInterval(() => {
      nextSlide();
    }, 4500);

    return () => clearInterval(interval);
  }, [isPlaying, isHovered, isFocused, prefersReducedMotion, nextSlide]);

  // Touch event handlers for mobile swiping
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchDeltaX(0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const currentX = e.touches[0].clientX;
    setTouchDeltaX(currentX - touchStartX);
  };

  const handleTouchEnd = () => {
    if (touchStartX === null) return;
    const swipeThreshold = 50;
    if (touchDeltaX < -swipeThreshold) {
      nextSlide();
    } else if (touchDeltaX > swipeThreshold) {
      prevSlide();
    }
    setTouchStartX(null);
    setTouchDeltaX(0);
  };

  const handleItemOrder = (item: MenuItem) => {
    const isCustomizable =
      Boolean(item.hasFlavorSelection) ||
      Boolean(item.hasPastaSelection) ||
      Boolean(item.sauceOptions && item.sauceOptions.length > 0);

    if (isCustomizable) {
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
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={() => setIsFocused(false)}
      className="relative w-full overflow-hidden select-none"
      aria-roledescription="carousel"
      aria-label="Signature Dishes 3D Carousel"
    >
      {/* Top Header & Carousel Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-pak-yellow bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 fill-pak-yellow" />
            <span>Interactive 3D Specialties</span>
          </span>
          <h3 className="font-display font-black text-2xl sm:text-3xl text-pak-black tracking-tight mt-1">
            Featured Specialties Carousel
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600">
            Swipe or use arrow buttons to explore our crowd favorites in 3D perspective.
          </p>
        </div>

        {/* Carousel Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Play/Pause Autoplay Toggle */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? "Pause auto-rotation" : "Start auto-rotation"}
            className="w-11 h-11 rounded-xl bg-white border border-zinc-300 hover:border-pak-yellow hover:bg-zinc-100 text-zinc-800 flex items-center justify-center transition-all cursor-pointer shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-zinc-700" />
            ) : (
              <Play className="w-4 h-4 text-amber-600 fill-amber-600" />
            )}
          </button>

          {/* Previous Slide Button */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous specialty dish"
            className="w-11 h-11 rounded-xl bg-white border border-zinc-300 hover:border-pak-yellow hover:bg-zinc-100 text-zinc-800 flex items-center justify-center transition-all cursor-pointer shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Next Slide Button */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next specialty dish"
            className="w-11 h-11 rounded-xl bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black flex items-center justify-center transition-all cursor-pointer shadow-md font-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Carousel Track Container with 3D Depth */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full py-4 overflow-hidden"
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
        >
          {carouselItems.map((item, idx) => {
            const isActive = idx === currentIndex;
            const isCustomizable =
              Boolean(item.hasFlavorSelection) ||
              Boolean(item.hasPastaSelection) ||
              Boolean(item.sauceOptions && item.sauceOptions.length > 0);

            return (
              <div
                key={item.id}
                className="w-full shrink-0 px-1 sm:px-2"
                aria-hidden={!isActive}
              >
                <ThreeDTiltCard
                  maxRotation={10}
                  scaleOnHover={1.01}
                  className="w-full"
                >
                  <div className="bg-white rounded-3xl border border-zinc-200/90 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-0 relative group">
                    {/* Visual Media Column (5 cols) */}
                    <div className="md:col-span-5 relative aspect-[16/11] md:aspect-auto min-h-[220px] sm:min-h-[280px] bg-zinc-950 overflow-hidden">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        priority={idx === 0}
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                        sizes="(max-width: 768px) 100vw, 450px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/85 via-black/20 to-transparent pointer-events-none" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                        {item.badge ? (
                          <span className="bg-pak-yellow text-pak-black font-extrabold text-[10px] sm:text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 fill-pak-black" />
                            <span>{item.badge}</span>
                          </span>
                        ) : item.isBestSeller ? (
                          <span className="bg-amber-500 text-white font-extrabold text-[10px] sm:text-xs px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 fill-white" />
                            <span>Best Seller</span>
                          </span>
                        ) : (
                          <span className="bg-black/75 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-zinc-700">
                            Antique Favorite
                          </span>
                        )}

                        <span className="bg-zinc-900/90 text-pak-yellow font-black text-xs px-2.5 py-1 rounded-full border border-pak-yellow/40">
                          #{idx + 1} of {totalSlides}
                        </span>
                      </div>

                      {/* Bottom Portion Tag */}
                      {item.portion && (
                        <div className="absolute bottom-3 left-3 z-10">
                          <span className="bg-black/80 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1 rounded-lg border border-white/10">
                            {item.portion}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content & Ordering Column (7 cols) */}
                    <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full inline-block">
                              Pak na Pak Specialty
                            </span>
                            <h4 className="font-display font-black text-2xl sm:text-3xl text-pak-black tracking-tight leading-tight mt-1 group-hover:text-amber-700 transition-colors">
                              {item.name}
                            </h4>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs text-zinc-400 block font-bold">Price</span>
                            <span className="font-display font-black text-3xl sm:text-4xl text-pak-black">
                              ₱{item.price}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm text-zinc-600 leading-relaxed">
                          {item.description}
                        </p>

                        {/* Flavor and Inclusions Highlights */}
                        <div className="flex flex-wrap gap-2 pt-1 text-xs font-extrabold">
                          {item.hasFlavorSelection && (
                            <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-xl">
                              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                              <span>Choice of 12 Chicken Glazes</span>
                            </span>
                          )}
                          {item.hasPastaSelection && (
                            <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-900 border border-orange-200 px-3 py-1 rounded-xl">
                              <Utensils className="w-3.5 h-3.5 text-orange-600" />
                              <span>Spaghetti or Carbonara Pasta</span>
                            </span>
                          )}
                          {item.sauceOptions && item.sauceOptions.length > 0 && (
                            <span className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 border border-zinc-200 px-3 py-1 rounded-xl">
                              <span>{item.sauceOptions.join(" • ")}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Primary Order Action Button */}
                      <div className="pt-2 border-t border-zinc-100 flex flex-col sm:flex-row items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleItemOrder(item)}
                          disabled={!item.inStock}
                          className={`w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-black text-sm transition-all duration-200 cursor-pointer min-h-[48px] ${
                            item.inStock
                              ? "bg-pak-black hover:bg-zinc-850 text-white hover:text-pak-yellow shadow-lg active:scale-98 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                              : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
                          }`}
                        >
                          {isCustomizable ? (
                            <SlidersHorizontal className="w-4 h-4 text-pak-yellow shrink-0 stroke-[2.4]" />
                          ) : (
                            <Bike className="w-4 h-4 text-pak-yellow shrink-0 stroke-[2.4]" />
                          )}
                          <span>
                            {item.inStock
                              ? isCustomizable
                                ? `Customize Glaze & Order • ₱${item.price}`
                                : `Order via Delivery Rider • ₱${item.price}`
                              : "Sold Out Today"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </ThreeDTiltCard>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Pill Indicators */}
      <div className="flex items-center justify-center gap-2 mt-5">
        {carouselItems.map((_, dotIdx) => {
          const isActive = dotIdx === currentIndex;
          return (
            <button
              key={dotIdx}
              type="button"
              onClick={() => goToSlide(dotIdx)}
              aria-label={`Jump to slide ${dotIdx + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer min-w-[10px] ${
                isActive
                  ? "w-8 bg-pak-yellow shadow-sm"
                  : "w-2.5 bg-zinc-300 hover:bg-zinc-400"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}