"use client";

import React, { useState } from "react";
import {
  LocateFixed,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  MapPin,
  ExternalLink,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  ANTIQUE_BARANGAYS,
  AntiqueBarangaySpot,
  buildGoogleMapsEmbedUrl,
  getGpsAccuracyStatus,
} from "@pak-na-pak/shared";
import type { DeliveryLiveLocation } from "@/context/CartContext";
import {
  createManualBarangayPin,
  detectBestGpsLocation,
} from "@/lib/liveLocationService";

interface LiveLocationPickerProps {
  liveLocation: DeliveryLiveLocation | null;
  onChangeLocation: (location: DeliveryLiveLocation | null) => void;
  variant?: "compact" | "full";
}

const FEATURED_BARANGAY_IDS = [
  "funda-dalipe",
  "atabay",
  "madrangca",
  "poblacion",
  "san-angel",
  "badiang",
  "cansadan-tubudan",
  "maybato-norte",
  "san-fernando",
  "san-pedro",
  "sibalom-poblacion",
];

const FEATURED_BARANGAYS: AntiqueBarangaySpot[] = FEATURED_BARANGAY_IDS.map((id) =>
  ANTIQUE_BARANGAYS.find((b) => b.id === id)
).filter((b): b is AntiqueBarangaySpot => Boolean(b));

export default function LiveLocationPicker({
  liveLocation,
  onChangeLocation,
  variant = "full",
}: LiveLocationPickerProps) {
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isMapExpanded, setIsMapExpanded] = useState(true);

  const isCompact = variant === "compact";

  const celebratePin = () => {
    try {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.65 },
        colors: ["#10B981", "#FFC700", "#111111"],
      });
    } catch {
      // Ignore confetti issues in headless or restricted contexts
    }
  };

  const handleDetectGps = async () => {
    setIsLocating(true);
    setLocationError(null);
    try {
      const detected = await detectBestGpsLocation();
      onChangeLocation(detected);
      setIsMapExpanded(true);
      celebratePin();
    } catch (err) {
      setLocationError(
        err instanceof Error
          ? err.message
          : "Unable to detect GPS location. Tap your barangay below instead."
      );
    } finally {
      setIsLocating(false);
    }
  };

  const handleSelectBarangay = (spot: AntiqueBarangaySpot) => {
    setLocationError(null);
    onChangeLocation(createManualBarangayPin(spot));
    setIsMapExpanded(true);
  };

  const accuracyInfo = liveLocation
    ? getGpsAccuracyStatus(liveLocation.accuracy)
    : null;
  const isManualPin = liveLocation?.source === "manual-barangay";
  const isLowPrecisionWarning = Boolean(
    liveLocation && !isManualPin && accuracyInfo?.needsVerify
  );
  const embedSrc = liveLocation
    ? liveLocation.embedUrl ||
      buildGoogleMapsEmbedUrl(liveLocation.lat, liveLocation.lng)
    : "";

  return (
    <div className="space-y-2.5">
      {!liveLocation ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleDetectGps}
            disabled={isLocating}
            className={`w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pak-yellow via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-pak-yellow text-pak-black font-extrabold rounded-xl shadow-sm transition-all active:scale-[0.98] cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
              isCompact ? "text-xs py-2.5 px-3" : "text-xs sm:text-sm py-3.5 px-4 shadow-md"
            }`}
          >
            {isLocating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-pak-black shrink-0" aria-hidden="true" />
                <span>Refining accurate GPS pin in Antique...</span>
              </>
            ) : (
              <>
                <LocateFixed className="w-4 h-4 text-pak-black stroke-[2.4] shrink-0" aria-hidden="true" />
                <span>Turn On GPS / Pin My Exact Location</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-zinc-600 text-center">
            Uses high-accuracy GPS sampling + verified Antique barangay mapping so riders land on your exact street.
          </p>
        </div>
      ) : (
        <div
          className={`rounded-xl border p-3 space-y-2.5 ${
            isLowPrecisionWarning
              ? "bg-amber-50 border-amber-300"
              : "bg-emerald-50 border-emerald-300"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5 min-w-0">
              <span
                className={`text-[10px] uppercase font-black flex items-center gap-1 ${
                  isLowPrecisionWarning ? "text-amber-900" : "text-emerald-800"
                }`}
              >
                {isLowPrecisionWarning ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isManualPin
                    ? "Verified Antique Barangay Pin Ready"
                    : accuracyInfo?.label || "Live Location Pin Ready"}
                </span>
              </span>

              <p className="text-xs sm:text-sm font-extrabold text-zinc-900 leading-snug break-words">
                {liveLocation.addressText}
              </p>

              <p className="text-[10px] text-zinc-600 font-mono">
                {liveLocation.lat.toFixed(6)}, {liveLocation.lng.toFixed(6)}{" "}
                {isManualPin
                  ? "• Customer Selected Pin"
                  : `• ±${liveLocation.accuracy}m`}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={isLocating}
                aria-label="Re-scan GPS position"
                title="Re-scan GPS position"
                className={`p-2 rounded-lg transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                  isLowPrecisionWarning
                    ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                    : "bg-emerald-100 hover:bg-emerald-200 text-emerald-800"
                }`}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {isLowPrecisionWarning && (
            <p className="text-[11px] font-medium text-amber-900 bg-white/80 border border-amber-200 rounded-lg px-2.5 py-2 leading-snug">
              {accuracyInfo?.summary}
            </p>
          )}

          {/* Embedded Live Map Preview */}
          <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between px-2.5 py-1.5 bg-zinc-50 border-b border-zinc-200">
              <span className="text-[10px] font-bold text-zinc-700 inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-rose-600" aria-hidden="true" />
                <span>Live Map Preview</span>
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={liveLocation.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-800 hover:underline"
                >
                  <span>Open Maps</span>
                  <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsMapExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-0.5 text-[10px] font-bold text-zinc-600 hover:text-zinc-900 cursor-pointer px-1 py-0.5 rounded"
                  aria-expanded={isMapExpanded}
                >
                  <span>{isMapExpanded ? "Hide" : "Show"}</span>
                  {isMapExpanded ? (
                    <ChevronUp className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3 h-3" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {isMapExpanded && (
              <iframe
                key={embedSrc}
                title="Live pinned delivery map in Antique"
                src={embedSrc}
                className={`w-full border-0 ${isCompact ? "h-36" : "h-44"}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
        </div>
      )}

      {locationError && (
        <div
          role="alert"
          className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{locationError}</span>
        </div>
      )}

      {/* Barangay Pin Quick Correction / Selector */}
      <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 space-y-1.5">
        <p className="text-[11px] font-bold text-zinc-700 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-amber-600 shrink-0" aria-hidden="true" />
          <span>
            {liveLocation
              ? "Wrong barangay on map? Tap yours to move the live pin:"
              : "Or pin your exact Antique barangay in one tap:"}
          </span>
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pin Antique barangay">
          {FEATURED_BARANGAYS.map((spot) => {
            const isSelected = liveLocation?.barangayId === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectBarangay(spot)}
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer min-h-[34px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                  isSelected
                    ? "bg-pak-black text-pak-yellow border-pak-black shadow-xs"
                    : "bg-white hover:bg-pak-yellow/20 text-zinc-800 border-zinc-200 hover:border-pak-black/40"
                }`}
              >
                {spot.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
