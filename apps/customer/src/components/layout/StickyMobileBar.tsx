"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Utensils, Calendar, ShoppingBag, Phone, Bike } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { STORE_INFO } from "@/data/storeData";

export default function StickyMobileBar() {
  const { cartCount, cartTotal, setIsCartOpen, openDeliveryModal, openReservationModal } = useCart();
  const shouldReduceMotion = useReducedMotion();

  return (
    <aside aria-label="Mobile quick actions" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-pak-black/95 backdrop-blur-lg border-t border-zinc-800 px-2 sm:px-3 py-2 pb-safe w-full max-w-full">
      <div className="max-w-md mx-auto flex items-center justify-between gap-1 w-full">
        {/* Menu shortcut */}
        <motion.div whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }} className="flex-1">
          <Link
            href="/#menu"
            className="w-full flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-200 hover:text-pak-yellow hover:bg-zinc-800 transition-colors min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <Utensils className="w-5 h-5 text-pak-yellow" aria-hidden="true" />
            <span className="text-[10px] font-bold mt-0.5">Menu</span>
          </Link>
        </motion.div>

        {/* Direct Table & Samgyup Reservation */}
        <motion.button
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          type="button"
          onClick={() => openReservationModal("san-jose", "Unlimited Samgyupsal Grill", "Set B")}
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-200 hover:text-pak-yellow hover:bg-zinc-800 transition-colors min-h-[44px] cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
        >
          <Calendar className="w-5 h-5 text-pak-yellow stroke-[2.2]" aria-hidden="true" />
          <span className="text-[10px] font-bold mt-0.5">Reserve</span>
        </motion.button>

        {/* Direct Delivery Riders */}
        <motion.button
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          type="button"
          onClick={() => openDeliveryModal()}
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-200 hover:text-pak-yellow hover:bg-zinc-800 transition-colors min-h-[44px] cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
        >
          <Bike className="w-5 h-5 text-pak-yellow stroke-[2.2]" aria-hidden="true" />
          <span className="text-[10px] font-bold mt-0.5">Riders</span>
        </motion.button>

        {/* Call shortcut */}
        <motion.div whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }} className="flex-1">
          <a
            href={`tel:${STORE_INFO.contactNumber}`}
            className="w-full flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-200 hover:text-pak-yellow hover:bg-zinc-800 transition-colors min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <Phone className="w-5 h-5 text-pak-yellow" aria-hidden="true" />
            <span className="text-[10px] font-bold mt-0.5">Call</span>
          </a>
        </motion.div>

        {/* Floating Cart / Pabili List Pill */}
        <motion.button
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => setIsCartOpen(true)}
          className="flex-[1.5] flex items-center justify-between bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold px-2.5 sm:px-3 py-2 rounded-xl shadow-lg cursor-pointer min-h-[44px] shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
          aria-label={`View Order Bag (${cartCount} items, ₱${cartTotal > 0 ? cartTotal : 0})`}
        >
          <div className="flex items-center gap-1">
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-black">Bag</span>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                className="bg-pak-black text-pak-yellow text-[10px] font-black px-1.5 py-0.5 rounded-full shrink-0"
              >
                {cartCount}
              </motion.span>
            )}
          </div>
          <span className="text-xs font-black ml-1 whitespace-nowrap shrink-0">
            ₱{cartTotal > 0 ? cartTotal : 0}
          </span>
        </motion.button>
      </div>
    </aside>
  );
}
