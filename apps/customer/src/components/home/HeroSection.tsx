"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, Volume2, VolumeX, ArrowDown, RotateCcw } from "lucide-react";
import { useCart } from "@/context/CartContext";

const HERO_VIDEO_SRC = "/videos/pak-na-pak-hero.mp4";
const HERO_POSTER_SRC = "/videos/pak-na-pak-hero-poster.jpg";

export default function HeroSection() {
  const { openReservationModal } = useCart();
  const [isMuted, setIsMuted] = useState(true);
  const [hasEnded, setHasEnded] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const scrollToMenu = useCallback(() => {
    const menuEl = document.getElementById("menu");
    if (menuEl) {
      menuEl.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  }, [shouldReduceMotion]);

  // Keep muted property synchronized and pause offscreen / backgrounded playback before video ends.
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof IntersectionObserver === "undefined") {
      return;
    }

    const syncVisibilityPlayback = () => {
      const video = videoRef.current;
      if (!video || hasEnded) return;
      if (document.hidden) {
        video.pause();
      } else {
        const rect = heroEl.getBoundingClientRect();
        if (rect.bottom > window.innerHeight * 0.15) {
          video.play().catch(() => {});
        }
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video || hasEnded) return;
        if (entry.isIntersecting && !document.hidden) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(heroEl);
    document.addEventListener("visibilitychange", syncVisibilityPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibilityPlayback);
    };
  }, [hasEnded]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      const video = videoRef.current;
      if (video) {
        video.muted = next;
        if (!next && video.paused && !hasEnded) {
          video.play().catch(() => {});
        }
      }
      return next;
    });
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    setHasEnded(false);
    video.currentTime = 0;
    video.play().catch(() => {});
  };

  // Smoothly advance visitors down to the menu once the video finishes, unless they already scrolled away or opened a dialog.
  const handleVideoEnded = () => {
    setHasEnded(true);
    if (document.querySelector('[role="dialog"]')) {
      return;
    }
    const heroEl = heroRef.current;
    if (heroEl) {
      const rect = heroEl.getBoundingClientRect();
      if (rect.bottom < window.innerHeight * 0.45 || window.scrollY > heroEl.offsetHeight * 0.55) {
        return;
      }
    }
    scrollToMenu();
  };

  return (
    <section
      ref={heroRef}
      className="relative w-full max-w-full h-screen supports-[height:100dvh]:h-dvh min-h-[580px] overflow-hidden bg-black text-white flex flex-col justify-end"
    >
      {/* Full-Screen Background Landscape Video */}
      <video
        ref={videoRef}
        src={HERO_VIDEO_SRC}
        poster={HERO_POSTER_SRC}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={handleVideoEnded}
        onPlay={() => setHasEnded(false)}
        aria-label="Full Pak Meal hero background video"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Dark Readability Gradient Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/30 pointer-events-none"
      />

      {/* Top-Right Compact Mute/Unmute Toggle (clears fixed top navbar cleanly) */}
      <div className="absolute top-24 sm:top-28 right-4 sm:right-8 z-20 flex items-center gap-2">
        {hasEnded && (
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay hero video"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/70 backdrop-blur-md border border-white/20 hover:border-pak-yellow text-zinc-100 hover:text-pak-yellow text-xs font-bold cursor-pointer transition-colors min-h-[40px] shadow-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Replay</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? "Unmute hero video audio" : "Mute hero video audio"}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full backdrop-blur-md border text-xs font-extrabold cursor-pointer transition-colors min-h-[40px] shadow-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
            isMuted
              ? "bg-black/70 hover:bg-black/85 text-white border-white/20 hover:border-pak-yellow"
              : "bg-pak-yellow text-pak-black border-pak-yellow"
          }`}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-pak-yellow shrink-0" aria-hidden="true" />
              <span>Unmute</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-pak-black shrink-0" aria-hidden="true" />
              <span>Sound On</span>
            </>
          )}
        </button>
      </div>

      {/* Bottom-Left Overlay Hero Copy & CTAs */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32 md:pb-24">
        <div className="max-w-xl space-y-3 sm:space-y-4 text-left">
          <div className="inline-flex flex-wrap items-center gap-2 bg-black/60 backdrop-blur-md border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-bold text-zinc-100">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-pak-yellow">Now Serving in San Jose &amp; Sibalom, Antique</span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl xl:text-7xl tracking-tight leading-[1.03] text-white drop-shadow-lg">
            SULIT SA SARAP. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pak-yellow via-amber-300 to-yellow-200">
              BUSOG KA.
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-zinc-200 font-medium leading-relaxed drop-shadow-md">
            Crispy fried chicken in 12 signature glazes, wok-tossed chao fan, sizzling hot plates, barkada bundles, and all-you-can-eat samgyupsal grill.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#menu"
              onClick={(e) => {
                e.preventDefault();
                scrollToMenu();
              }}
              className="inline-flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-sm sm:text-base px-6 py-3 sm:py-3.5 rounded-xl shadow-xl shadow-black/40 hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 cursor-pointer min-h-[44px] sm:min-h-[48px] whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>View Full Menu</span>
              <ArrowRight className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => openReservationModal("san-jose", "Unlimited Samgyupsal Grill", "Set B")}
              className="inline-flex items-center justify-center gap-2 bg-black/65 hover:bg-black/85 text-white font-extrabold text-sm sm:text-base px-5 py-3 sm:py-3.5 rounded-xl border border-white/25 hover:border-pak-yellow backdrop-blur-md transition-all duration-200 cursor-pointer min-h-[44px] sm:min-h-[48px] whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
            >
              <Calendar className="w-4 h-4 text-pak-yellow stroke-[2.3] shrink-0" aria-hidden="true" />
              <span>Reserve a Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-Center Scroll Indicator */}
      <div className="absolute bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-20">
        <button
          type="button"
          onClick={scrollToMenu}
          className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-zinc-100 hover:text-pak-yellow bg-black/65 hover:bg-black/80 backdrop-blur-md border border-white/20 hover:border-pak-yellow/60 px-4 py-2 rounded-full shadow-lg cursor-pointer transition-colors whitespace-nowrap min-h-[40px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
        >
          <span>Scroll or wait to explore menu</span>
          <ArrowDown
            className={`w-4 h-4 text-pak-yellow shrink-0 ${shouldReduceMotion ? "" : "animate-bounce"}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
