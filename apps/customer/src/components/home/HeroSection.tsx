"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  Flame,
  ArrowRight,
  Sparkles,
  MapPin,
  Clock,
  Star,
  Utensils,
  ChevronRight,
  Calendar,
  Play,
  Pause,
  ChevronDown,
  Volume2,
  VolumeX,
  Film,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { MENU_ITEMS, resolveSamgyupSetCode } from "@pak-na-pak/shared";

interface ShowcaseDish {
  id: string;
  tag: string;
  title: string;
  tabLabel: string;
  description: string;
  price: number;
  origPrice: number;
  image: string;
  video?: string;
  poster?: string;
  badge: string;
  recommendedGlazes: string[];
  isSamgyup?: boolean;
}

const SHOWCASE_DISHES: ShowcaseDish[] = [
  {
    id: "full-pak-meal",
    tag: "Top Solo Seller • Watch It Sizzle",
    title: "Full Pak Meal",
    tabLabel: "Full Pak Meal",
    description: "2 pcs Crispy Fried Chicken + Savory Pasta + Hot Steamed Rice",
    price: 99,
    origPrice: 129,
    image: "/dishes/full-pak-meal-carbonara.jpg",
    video: "/videos/pak-na-pak-hero.mp4",
    poster: "/videos/pak-na-pak-hero-poster.jpg",
    badge: "₱99 Hit • Reel",
    recommendedGlazes: ["Garlic Parmesan", "Spicy Buffalo", "Honey Glazed"],
  },
  {
    id: "samgyup-set-b",
    tag: "Korean Grill Feast",
    title: "Unli Samgyupsal Grill",
    tabLabel: "Samgyupsal",
    description: "All-you-can-eat pork belly, chicken, melted cheese & 8 Korean banchan",
    price: 299,
    origPrice: 349,
    image: "/dishes/samgyup-feast-grill.jpg",
    badge: "Dine-In Only",
    recommendedGlazes: ["Set A • ₱249", "Set B • ₱299", "Set C • ₱499"],
    isSamgyup: true,
  },
  {
    id: "fried-chicken-chao-fan",
    tag: "Wok-Tossed Hit",
    title: "Fried Chicken Chao Fan",
    tabLabel: "Chao Fan",
    description: "Wok-fried seasoned rice topped with golden crispy glazed chicken fillet",
    price: 99,
    origPrice: 119,
    image: "/dishes/fried-chicken-chao-fan.jpg",
    badge: "New Hit",
    recommendedGlazes: ["Teriyaki", "Salted Egg", "Korean BBQ"],
  },
  {
    id: "bundle-10pcs-chicken",
    tag: "Barkada Favorite",
    title: "10 pcs Chicken Bucket",
    tabLabel: "10 pcs Bucket",
    description: "Crispy chicken bucket customizable in your favorite signature glazes",
    price: 269,
    origPrice: 319,
    image: "/dishes/chicken-bundle-wings.jpg",
    badge: "Barkada Feast",
    recommendedGlazes: ["Spicy Buffalo", "Garlic Parmesan", "Chili Cheese"],
  },
];

export default function HeroSection() {
  const { openCustomizer, openReservationModal } = useCart();
  const [selectedDishIndex, setSelectedDishIndex] = useState(0);
  const [isCarouselPlaying, setIsCarouselPlaying] = useState(true);
  const [isReelPausedByInteraction, setIsReelPausedByInteraction] = useState(false);
  const [userPausedVideo, setUserPausedVideo] = useState(false);
  const [manualPlayUnderReducedMotion, setManualPlayUnderReducedMotion] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const showcaseY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  const activeDish = SHOWCASE_DISHES[selectedDishIndex];
  const isVideoSlide = Boolean(activeDish.video);
  const isVideoActive =
    isVideoSlide &&
    isHeroInView &&
    isPageVisible &&
    (shouldReduceMotion ? manualPlayUnderReducedMotion : !userPausedVideo);

  // Pause hero video/reel automatically when scrolled offscreen or browser tab is hidden.
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(heroEl);

    const handleVisibility = () => {
      setIsPageVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Sync HTML5 video playback and mute state cleanly without uncaught autoplay promise errors.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVideoSlide) {
      return;
    }

    video.muted = isMuted;
    if (isVideoActive) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [isVideoSlide, isVideoActive, isMuted]);

  // Keep the primary Full Pak Video looping cleanly; only auto-rotate photo tabs if enabled.
  useEffect(() => {
    if (isVideoSlide || !isCarouselPlaying || isReelPausedByInteraction || shouldReduceMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setSelectedDishIndex((prev) => (prev + 1) % SHOWCASE_DISHES.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [isVideoSlide, isCarouselPlaying, isReelPausedByInteraction, shouldReduceMotion]);

  const handleTogglePlayback = () => {
    if (isVideoSlide) {
      if (shouldReduceMotion) {
        setManualPlayUnderReducedMotion((prev) => !prev);
      } else {
        setUserPausedVideo((prev) => !prev);
      }
      return;
    }
    setIsCarouselPlaying((prev) => !prev);
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
        if (!next && videoRef.current.paused && !userPausedVideo) {
          videoRef.current.play().catch(() => {});
        }
      }
      return next;
    });
  };

  const handleOrderShowcaseDish = (option?: string) => {
    if (activeDish.isSamgyup) {
      openReservationModal(
        "san-jose",
        "Unlimited Samgyupsal Grill",
        resolveSamgyupSetCode(option || activeDish.id)
      );
      return;
    }

    const menuItem = MENU_ITEMS.find((m) => m.id === activeDish.id) || MENU_ITEMS[0];
    openCustomizer(menuItem, option ? { flavor: option } : undefined);
  };

  return (
    <section
      ref={heroRef}
      className="relative bg-pak-black text-white overflow-x-clip pt-6 pb-12 lg:py-16 border-b border-zinc-800 w-full max-w-full"
    >
      {/* Background Glows and Food Pattern */}
      <div className="absolute inset-0 bg-food-pattern opacity-60 pointer-events-none" />
      <div className="absolute -top-32 right-[-8rem] w-[34rem] h-[34rem] bg-pak-yellow/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-64 h-64 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Text Column (7 cols) */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            {/* Location & Status Tag */}
            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 border-b border-zinc-700 pb-2 text-xs font-bold text-zinc-200">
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
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                href="#menu"
                className="inline-flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-base px-7 py-3.5 rounded-xl shadow-lg shadow-pak-yellow/15 hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 cursor-pointer min-h-[48px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
              >
                <span>View Full Menu</span>
                <ArrowRight className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => openReservationModal("san-jose", "Unlimited Samgyupsal Grill", "Set B")}
                className="inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-xl border border-zinc-700 hover:border-pak-yellow transition-all duration-200 cursor-pointer min-h-[48px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
              >
                <Calendar className="w-5 h-5 text-pak-yellow stroke-[2.3]" aria-hidden="true" />
                <span>Reserve a Table</span>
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

          {/* Right Visual Showcase (5 cols) with Scroll Depth */}
          <div className="lg:col-span-5 relative">
            <motion.div
              style={shouldReduceMotion ? undefined : { y: showcaseY }}
              className="relative mx-auto max-w-md lg:max-w-none"
            >
              {/* Outer Golden Border Card (static transform avoids CSS 3D hit-test drift on video & controls) */}
              <div
                onMouseEnter={() => {
                  if (!isVideoSlide) setIsReelPausedByInteraction(true);
                }}
                onMouseLeave={() => {
                  if (!isVideoSlide) setIsReelPausedByInteraction(false);
                }}
                className="relative rounded-2xl p-1.5 bg-pak-yellow shadow-2xl shadow-black/35 transition-shadow duration-300 hover:shadow-pak-yellow/20"
              >
                <div className="relative rounded-xl overflow-hidden bg-zinc-950 border border-black/20 flex flex-col">
                  {/* Top Showcase Chrome (kept clear of 16:9 video frame so logos & text stay 100% uncropped) */}
                  <div className="bg-zinc-950 px-3 sm:px-4 pt-3 pb-2.5 border-b border-zinc-800/90 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="bg-pak-yellow text-pak-black font-extrabold text-[10px] sm:text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm whitespace-nowrap">
                        <Flame className="w-3 h-3 fill-pak-black shrink-0" aria-hidden="true" />
                        <span>Antique’s #1</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {isVideoSlide && (
                          <button
                            type="button"
                            onClick={handleToggleMute}
                            aria-label={isMuted ? "Unmute hero video audio" : "Mute hero video audio"}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold cursor-pointer transition-colors min-h-[32px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
                              isMuted
                                ? "bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-zinc-700"
                                : "bg-pak-yellow text-pak-black border-pak-yellow"
                            }`}
                          >
                            {isMuted ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5 text-pak-yellow shrink-0" aria-hidden="true" />
                                <span>Sound</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5 text-pak-black shrink-0" aria-hidden="true" />
                                <span>On</span>
                              </>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={handleTogglePlayback}
                          aria-label={
                            isVideoSlide
                              ? isVideoActive
                                ? "Pause hero showcase video"
                                : "Play hero showcase video"
                              : isCarouselPlaying
                              ? "Pause hero showcase reel"
                              : "Play hero showcase reel"
                          }
                          className="bg-zinc-900 hover:bg-zinc-800 text-pak-yellow p-1.5 rounded-full border border-zinc-700 cursor-pointer transition-colors min-w-[32px] min-h-[32px] flex items-center justify-center focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                        >
                          {(isVideoSlide ? isVideoActive : isCarouselPlaying && !shouldReduceMotion) ? (
                            <Pause className="w-3.5 h-3.5 fill-pak-yellow" aria-hidden="true" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-pak-yellow ml-0.5" aria-hidden="true" />
                          )}
                        </button>

                        <span className="bg-zinc-900 text-zinc-100 text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-full border border-zinc-700 whitespace-nowrap">
                          {activeDish.badge}
                        </span>
                      </div>
                    </div>

                    {/* Interactive Dish Switcher Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                      {SHOWCASE_DISHES.map((dish, idx) => {
                        const isActive = idx === selectedDishIndex;
                        return (
                          <button
                            key={dish.id}
                            type="button"
                            onClick={() => setSelectedDishIndex(idx)}
                            className={`inline-flex items-center gap-1 text-[10px] sm:text-xs font-extrabold px-2.5 py-1 rounded-lg transition-colors duration-150 cursor-pointer border whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
                              isActive
                                ? "bg-pak-yellow text-pak-black border-pak-yellow shadow-sm"
                                : "bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-zinc-800 hover:text-white"
                            }`}
                          >
                            {dish.video && (
                              <Film
                                className={`w-3 h-3 shrink-0 ${
                                  isActive ? "text-pak-black" : "text-pak-yellow"
                                }`}
                                aria-hidden="true"
                              />
                            )}
                            <span>{dish.tabLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                    {/* Full 16:9 Cinema Stage (uncropped video or landscape food photo) */}
                    <div className="relative aspect-video w-full bg-black overflow-hidden">
                      {activeDish.video ? (
                        <>
                          <video
                            ref={videoRef}
                            src={activeDish.video}
                            poster={activeDish.poster || activeDish.image}
                            autoPlay={!shouldReduceMotion && !userPausedVideo}
                            muted={isMuted}
                            loop
                            playsInline
                            preload="metadata"
                            aria-label={`${activeDish.title} showcase video`}
                            onClick={handleTogglePlayback}
                            className="w-full h-full object-cover cursor-pointer"
                          />
                          {!isVideoActive && (
                            <button
                              type="button"
                              onClick={handleTogglePlayback}
                              aria-label="Play hero showcase video"
                              className="absolute inset-0 flex items-center justify-center bg-black/35 hover:bg-black/45 transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                            >
                              <span className="w-14 h-14 rounded-full bg-pak-black/90 border-2 border-pak-yellow text-pak-yellow flex items-center justify-center shadow-2xl transition-transform hover:scale-105">
                                <Play className="w-6 h-6 fill-pak-yellow ml-0.5" aria-hidden="true" />
                              </span>
                            </button>
                          )}
                        </>
                      ) : (
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeDish.id}
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.25, scale: 1.02 }}
                            animate={
                              shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 1, scale: 1.07 }
                            }
                            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.2 }}
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : {
                                    opacity: { duration: 0.4, ease: "easeOut" },
                                    scale: { duration: 5.2, ease: "linear" },
                                  }
                            }
                            className="absolute inset-0"
                          >
                            <Image
                              src={activeDish.image}
                              alt={activeDish.title}
                              fill
                              priority
                              fetchPriority="high"
                              className="object-cover"
                              sizes="(max-width: 1024px) 100vw, 520px"
                            />
                          </motion.div>
                        </AnimatePresence>
                      )}
                    </div>

                    {/* Bottom Dish Showcase Panel */}
                    <div className="bg-zinc-950 p-3.5 sm:p-4 border-t border-zinc-800/90">
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-pak-yellow flex items-center gap-1">
                            <Sparkles className="w-3 h-3 fill-pak-yellow" aria-hidden="true" />
                            <span>{activeDish.tag}</span>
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

                      {/* Glaze / Set Recommendations & Direct Action Button */}
                      <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] text-zinc-300 font-semibold hidden xs:inline">
                            {activeDish.isSamgyup ? "Sets:" : "Glazes:"}
                          </span>
                          {activeDish.recommendedGlazes.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleOrderShowcaseDish(opt)}
                              title={
                                activeDish.isSamgyup
                                  ? `Reserve Samgyupsal table (${opt})`
                                  : `Order ${activeDish.title} with ${opt}`
                              }
                              className="text-[10px] bg-zinc-800 hover:bg-amber-400 text-amber-300 hover:text-pak-black font-bold px-2 py-1 rounded border border-zinc-700 hover:border-amber-300 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOrderShowcaseDish()}
                          className="inline-flex items-center gap-1 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-black text-xs px-3.5 py-2 rounded-xl transition-transform active:scale-[0.98] cursor-pointer shadow-sm ml-auto min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
                        >
                          {activeDish.isSamgyup && (
                            <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {activeDish.isSamgyup ? "Reserve Table" : "Customize & Order"}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

            </motion.div>
          </div>
        </div>

        {/* Subtle Editorial Scroll Cue */}
        <div className="hidden lg:flex justify-center mt-10">
          <Link
            href="#bestsellers"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-pak-yellow transition-colors py-2 px-4 rounded-full border border-zinc-800 hover:border-pak-yellow/40 bg-zinc-900/60"
          >
            <span>Scroll to Explore Specialties</span>
            <ChevronDown
              className={`w-4 h-4 text-pak-yellow ${shouldReduceMotion ? "" : "animate-bounce"}`}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}