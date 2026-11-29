"use client";

import React from "react";
import Image from "next/image";
import { Bike, Sparkles, Flame, SlidersHorizontal, Utensils, Calendar } from "lucide-react";
import {
  isUnlimitedItem,
  resolveSamgyupSetCode,
  resolveUnliPakCode,
  type MenuItem,
} from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { SUGO_PACKAGING_FEE } from "@/data/storeData";
import ThreeDTiltCard from "@/components/ui/ThreeDTiltCard";

interface MenuCardProps {
  item: MenuItem;
}

export default function MenuCard({ item }: MenuCardProps) {
  const { openCustomizer, openDeliveryModal, openReservationModal } = useCart();

  const isSamgyupsal = item.category === "samgyupsal";
  const isSamgyupSet = isSamgyupsal && item.id.startsWith("samgyup-set-");
  const isUnliChicken = !isSamgyupsal && isUnlimitedItem(item);
  const isSeatReservationOnly = isSamgyupsal || isUnliChicken;
  const samgyupSetCode = resolveSamgyupSetCode(item.id);
  const unliPakCode = resolveUnliPakCode(item.id);

  const isCustomizable =
    !isSeatReservationOnly &&
    (Boolean(item.hasFlavorSelection) ||
      Boolean(item.hasPastaSelection) ||
      Boolean(item.sauceOptions && item.sauceOptions.length > 0));

  const handleAction = () => {
    if (isSamgyupsal) {
      openReservationModal(
        "san-jose",
        "Unlimited Samgyupsal Grill",
        samgyupSetCode
      );
      return;
    }

    if (isUnliChicken) {
      openReservationModal(
        "san-jose",
        "Unlimited Chicken & Rice",
        undefined,
        unliPakCode
      );
      return;
    }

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
    <ThreeDTiltCard
      maxRotation={6}
      scaleOnHover={1.02}
      className="h-full"
    >
      <div
        className={`group bg-white rounded-3xl overflow-hidden border transition-all duration-200 flex flex-col justify-between h-full ${
          item.inStock
            ? "border-zinc-200 shadow-2xs hover:shadow-xl hover:border-pak-yellow/80"
            : "border-zinc-200 opacity-60 bg-zinc-50"
        }`}
      >
        <div>
          {/* Image Frame with reserved aspect ratio container */}
          <div className="relative aspect-[16/11] w-full overflow-hidden bg-zinc-100">
            <Image
              src={item.image}
              alt={item.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />

            {/* Top Badges */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
              {item.badge ? (
                <span className="bg-pak-yellow text-pak-black font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1">
                  <Sparkles className="w-3 h-3 fill-pak-black" />
                  <span>{item.badge}</span>
                </span>
              ) : item.isBestSeller ? (
                <span className="bg-amber-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-white" />
                  <span>Best Seller</span>
                </span>
              ) : <span />}

              {!item.inStock && (
                <span className="bg-rose-600 text-white font-black text-[10px] uppercase px-2 py-0.5 rounded-full shadow-md">
                  Sold Out
                </span>
              )}
            </div>

            {/* Portion Tag */}
            {item.portion && (
              <span className="absolute bottom-2 left-2.5 bg-black/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/10">
                {item.portion}
              </span>
            )}
          </div>

          {/* Content */}
          <div className="p-4 sm:p-5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-black text-base sm:text-lg text-pak-black leading-snug group-hover:text-amber-600 transition-colors">
                {item.name}
              </h3>
              <div className="text-right shrink-0">
                <span className="font-display font-black text-xl sm:text-2xl text-pak-black">
                  ₱{item.price}
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
              {item.description}
            </p>

            {/* Customization Options Hints */}
            <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-extrabold">
              {isSeatReservationOnly && (
                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">
                  <Calendar className="w-2.5 h-2.5 text-amber-700" aria-hidden="true" />
                  <span>Dine-In Only • Seat Reservation</span>
                </span>
              )}
              {item.hasFlavorSelection && (
                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">
                  <Sparkles className="w-2.5 h-2.5 text-amber-600" />
                  <span>12 Glaze Choices</span>
                </span>
              )}
              {item.hasPastaSelection && (
                <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-900 border border-orange-200 px-2 py-0.5 rounded-md">
                  <Utensils className="w-2.5 h-2.5 text-orange-600" />
                  <span>Spaghetti / Carbonara</span>
                </span>
              )}
              {item.sauceOptions && item.sauceOptions.length > 0 && (
                <span className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 border border-zinc-200 px-2 py-0.5 rounded-md">
                  <span>{item.sauceOptions.length} Sauce Options</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="p-4 sm:p-5 pt-0">
          <button
            type="button"
            onClick={handleAction}
            disabled={!item.inStock}
            className={`w-full group/btn relative overflow-hidden flex items-center justify-center gap-2 py-3 px-3.5 rounded-xl font-extrabold text-xs transition-all duration-200 cursor-pointer min-h-[44px] active:scale-[0.98] ${
              item.inStock
                ? "bg-pak-black hover:bg-zinc-800 text-white hover:text-pak-yellow shadow-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow focus-visible:ring-offset-2"
                : "bg-zinc-200 text-zinc-500 cursor-not-allowed"
            }`}
          >
            {/* Shimmer sweep on hover */}
            {item.inStock && (
              <div
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full duration-700 bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none transition-transform"
              />
            )}
            {isSeatReservationOnly ? (
              <Calendar className="w-3.5 h-3.5 text-pak-yellow shrink-0 group-hover/btn:scale-110 transition-transform duration-200" aria-hidden="true" />
            ) : isCustomizable ? (
              <SlidersHorizontal className="w-3.5 h-3.5 text-pak-yellow shrink-0 group-hover/btn:rotate-12 transition-transform duration-200" aria-hidden="true" />
            ) : (
              <Bike className="w-3.5 h-3.5 text-pak-yellow shrink-0 group-hover/btn:translate-x-1 transition-transform duration-200" aria-hidden="true" />
            )}
            <span className="truncate">
              {item.inStock
                ? isSamgyupsal
                  ? isSamgyupSet
                    ? `Reserve Seats (${samgyupSetCode}) • ₱${item.price}/hd`
                    : "Reserve Samgyup Seats (Dine-In)"
                  : isUnliChicken
                  ? `Reserve Seats (${unliPakCode}) • ₱${item.price}/hd`
                  : isCustomizable
                  ? "Select Glaze & Order"
                  : `Order via Rider • ₱${item.price}`
                : "Unavailable Today"}
            </span>
          </button>
        </div>
      </div>
    </ThreeDTiltCard>
  );
}