"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Utensils, MessageCircle, ShoppingBag, Phone, Bike } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { STORE_INFO } from "@/data/storeData";

export default function StickyMobileBar() {
  const { cartCount, cartTotal, setIsCartOpen, openDeliveryModal } = useCart();

  return (
    <aside aria-label="Mobile quick actions" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-pak-black/95 backdrop-blur-lg border-t border-zinc-800 px-2 sm:px-3 py-2 pb-safe w-full max-w-full">
      <div className="max-w-md mx-auto flex items-center justify-between gap-1 w-full">
        {/* Menu shortcut */}
        <motion.div whileTap={{ scale: 0.92 }} className="flex-1">
          <Link
            href="/#menu"
            className="w-full flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-300 hover:text-pak-yellow hover:bg-zinc-850 transition-colors min-h-[44px]"
          >
            <Utensils className="w-5 h-5 text-pak-yellow" />
            <span className="text-[10px] font-bold mt-0.5">Menu</span>
          </Link>
        </motion.div>

        {/* Direct Delivery Riders */}
        <motion.button
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={() => openDeliveryModal()}
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-300 hover:text-pak-yellow hover:bg-zinc-850 transition-colors min-h-[44px] cursor-pointer"
        >
          <Bike className="w-5 h-5 text-pak-yellow stroke-[2.2]" />
          <span className="text-[10px] font-bold mt-0.5">Riders</span>
        </motion.button>

        {/* Call shortcut */}
        <motion.div whileTap={{ scale: 0.92 }} className="flex-1">
          <a
            href={`tel:${STORE_INFO.contactNumber}`}
            className="w-full flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-300 hover:text-pak-yellow hover:bg-zinc-850 transition-colors min-h-[44px]"
          >
            <Phone className="w-5 h-5 text-pak-yellow" />
            <span className="text-[10px] font-bold mt-0.5">Call</span>
          </a>
        </motion.div>

        {/* Messenger Direct Order */}
        <motion.div whileTap={{ scale: 0.92 }} className="flex-1">
          <a
            href={STORE_INFO.messengerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-zinc-300 hover:text-pak-yellow hover:bg-zinc-850 transition-colors min-h-[44px]"
          >
            <MessageCircle className="w-5 h-5 text-pak-yellow" />
            <span className="text-[10px] font-bold mt-0.5">Chat</span>
          </a>
        </motion.div>

        {/* Floating Cart / Pabili List Pill */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsCartOpen(true)}
          className="flex-2 flex items-center justify-between bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold px-2.5 sm:px-3 py-2 rounded-xl shadow-lg cursor-pointer min-h-[44px] shrink-0"
          aria-label="View Order Bag"
        >
          <div className="flex items-center gap-1">
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="text-xs font-black">Bag</span>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                className="bg-pak-black text-pak-yellow text-[10px] font-black px-1.5 py-0.2 rounded-full shrink-0"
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
