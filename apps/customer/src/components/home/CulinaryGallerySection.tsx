"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Camera,
  Sparkles,
  Star,
  Quote,
  Maximize2,
  X,
  Bike,
  Calendar,
  SlidersHorizontal,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import {
  MENU_ITEMS,
  isUnlimitedItem,
  resolveSamgyupSetCode,
  resolveUnliPakCode,
  type MenuItem,
} from "@pak-na-pak/shared";
import { STORE_BRANCHES, SUGO_PACKAGING_FEE } from "@/data/storeData";
import { useCart } from "@/context/CartContext";
import { useModalAccessibility } from "@/lib/useModalAccessibility";
import { PAK_SPRINGS } from "@/lib/motion";
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from "@/components/ui/ScrollMotion";

interface GalleryShowcaseEntry {
  menuItemId: string;
  title: string;
  subtitle: string;
  image: string;
  tag: string;
  featuredSpan?: boolean;
}

const GALLERY_SHOWCASE: GalleryShowcaseEntry[] = [
  {
    menuItemId: "full-pak-meal",
    title: "Signature Full Pak Meal",
    subtitle: "2 pcs crispy glazed chicken, creamy carbonara or sweet spaghetti, and steamed rice.",
    image: "/dishes/full-pak-meal-carbonara.jpg",
    tag: "House Classic • ₱99",
    featuredSpan: true,
  },
  {
    menuItemId: "samgyup-set-b",
    title: "Sizzling Samgyupsal & Cheese",
    subtitle: "2 hours unlimited pork belly, marinated chicken, 8 side dishes & warm melted cheese.",
    image: "/dishes/samgyup-feast-grill.jpg",
    tag: "Dine-In Set B • ₱299/hd",
  },
  {
    menuItemId: "sizzling-sisig",
    title: "Cast-Iron Sizzling Sisig",
    subtitle: "Savory chopped pork sisig served piping hot with garlic bits and steamed rice.",
    image: "/dishes/sizzling-sisig.jpg",
    tag: "Sizzling Hit • ₱99",
  },
  {
    menuItemId: "pork-pepper-rice",
    title: "Sizzling Pork Pepper Rice",
    subtitle: "Caramelized pepper rice topped with sweet corn, tender pork cuts & house sauce.",
    image: "/dishes/pork-pepper-rice.jpg",
    tag: "Skillet Plate • ₱99",
  },
  {
    menuItemId: "korean-bibimbowl",
    title: "Korean Bibimbowl Feast",
    subtitle: "Crispy strips layered over seasoned rice, veggies, kimchi & savory Korean sauce.",
    image: "/dishes/korean-bibimbowl.jpg",
    tag: "Rice Bowl • ₱99",
  },
  {
    menuItemId: "bundle-10pcs-chicken",
    title: "10 pcs Chicken Bucket",
    subtitle: "Shareable crispy party bucket customizable with your favorite Pak na Pak glazes.",
    image: "/dishes/bundle-10pcs-chicken.jpg",
    tag: "Barkada Bucket • ₱269",
  },
  {
    menuItemId: "loaded-cheesy-fries",
    title: "Loaded Cheesy Fries",
    subtitle: "Golden criss-cut & shoe-string fries drenched in creamy cheddar cheese drizzle.",
    image: "/dishes/loaded-cheesy-fries.jpg",
    tag: "Snack Favorite • ₱99",
  },
  {
    menuItemId: "pitcher-blue-lemonade",
    title: "Ice-Cold Pitchers & Soju",
    subtitle: "Refreshing blue lemonade, cucumber pitchers, chilled beer, and Jinro Soju bottles.",
    image: "/dishes/pitcher-blue-lemonade.jpg",
    tag: "Refreshments • From ₱65",
  },
];

const FEATURED_REVIEWS = [
  {
    id: "editorial-rev-1",
    guest: "Althea M.",
    branch: "San Jose de Buenavista",
    highlight: "Full Pak Meal & Carbonara",
    quote:
      "Ang sarap ng Garlic Parm at Carbonara! Easily the best ₱99 Sulit combo here in San Jose, Antique.",
    rating: "10 / 10",
  },
  {
    id: "editorial-rev-2",
    guest: "Mark & Barkada",
    branch: "San Jose Main Branch",
    highlight: "Unli Samgyupsal Set B",
    quote:
      "Super enjoy sa unli samgyup with warm melted cheese dip and 8 side dishes! Sulit sobra for barkada nights.",
    rating: "10 / 10",
  },
  {
    id: "editorial-rev-3",
    guest: "Rhea Mae C.",
    branch: "Sibalom Branch",
    highlight: "Siomai Chao Fan & Delivery",
    quote:
      "Sobrang saya may Pak na Pak na sa Sibalom! Crispy pa rin ang chicken at mainit dumating sa rider delivery.",
    rating: "10 / 10",
  },
];

export default function CulinaryGallerySection() {
  const { openCustomizer, openDeliveryModal, openReservationModal } = useCart();
  const [selectedEntry, setSelectedEntry] = useState<GalleryShowcaseEntry | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useModalAccessibility({
    isOpen: Boolean(selectedEntry),
    onClose: () => setSelectedEntry(null),
    dialogRef: lightboxRef,
    initialFocusRef: closeButtonRef,
  });

  const resolveMenuItem = (menuItemId: string): MenuItem | undefined =>
    MENU_ITEMS.find((m) => m.id === menuItemId);

  const handleEntryAction = (entry: GalleryShowcaseEntry) => {
    const matchedItem = resolveMenuItem(entry.menuItemId);
    setSelectedEntry(null);

    if (!matchedItem) {
      openDeliveryModal();
      return;
    }

    if (matchedItem.category === "samgyupsal") {
      openReservationModal(
        "san-jose",
        "Unlimited Samgyupsal Grill",
        resolveSamgyupSetCode(matchedItem.id)
      );
      return;
    }

    if (isUnlimitedItem(matchedItem)) {
      openReservationModal(
        "san-jose",
        "Unlimited Chicken & Rice",
        undefined,
        resolveUnliPakCode(matchedItem.id)
      );
      return;
    }

    const isCustomizable =
      Boolean(matchedItem.hasFlavorSelection) ||
      Boolean(matchedItem.hasPastaSelection) ||
      Boolean(matchedItem.sauceOptions && matchedItem.sauceOptions.length > 0);

    if (isCustomizable) {
      openCustomizer(matchedItem);
      return;
    }

    openDeliveryModal({
      items: [
        {
          name: matchedItem.name,
          price: matchedItem.price,
          quantity: 1,
          details: matchedItem.portion,
        },
      ],
      total: matchedItem.price,
      packagingFee: SUGO_PACKAGING_FEE,
    });
  };

  const activeMatchedItem = selectedEntry ? resolveMenuItem(selectedEntry.menuItemId) : undefined;
  const isSelectedSamgyup = activeMatchedItem?.category === "samgyupsal";
  const isSelectedUnliChicken = Boolean(
    activeMatchedItem && !isSelectedSamgyup && isUnlimitedItem(activeMatchedItem)
  );
  const isSelectedSeatReservationOnly = Boolean(isSelectedSamgyup || isSelectedUnliChicken);
  const isSelectedCustomizable = Boolean(
    !isSelectedSeatReservationOnly &&
      activeMatchedItem &&
      (activeMatchedItem.hasFlavorSelection ||
        activeMatchedItem.hasPastaSelection ||
        (activeMatchedItem.sauceOptions && activeMatchedItem.sauceOptions.length > 0))
  );

  return (
    <section
      id="gallery"
      className="py-16 sm:py-20 bg-pak-black text-white relative w-full max-w-full overflow-x-clip border-y border-zinc-800"
    >
      {/* Subtle Ambient Gold Highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-food-pattern opacity-35 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-pak-yellow/10 blur-[130px] pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-14">
        {/* Editorial Header */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-pak-yellow bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-full">
                <Camera className="w-3.5 h-3.5 text-pak-yellow" aria-hidden="true" />
                <span>Fresh From Our Kitchen</span>
              </span>
              <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight">
                Crafted Fresh. <span className="text-pak-yellow">Served Sizzling Hot.</span>
              </h2>
              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                Tap any signature dish below to inspect full details, pick your favorite glaze, or reserve a Samgyupsal table in San Jose and Sibalom.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openReservationModal("san-jose", "Unlimited Samgyupsal Grill", "Set B")}
                className="inline-flex items-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-black text-xs sm:text-sm px-5 py-3 rounded-xl shadow-lg cursor-pointer transition-transform active:scale-[0.98] min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
              >
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Book Dining Table</span>
              </button>
              <a
                href={STORE_BRANCHES[0].googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 font-bold text-xs sm:text-sm px-4 py-3 rounded-xl transition-colors cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
              >
                <Star className="w-4 h-4 fill-pak-yellow text-pak-yellow shrink-0" aria-hidden="true" />
                <span>4.9/5 Google Reviews</span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
              </a>
            </div>
          </div>
        </ScrollReveal>

        {/* Bento Visual Dish Gallery */}
        <ScrollStagger
          staggerDelay={0.06}
          className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 auto-rows-[210px] sm:auto-rows-[235px]"
        >
          {GALLERY_SHOWCASE.map((entry) => (
            <ScrollStaggerItem
              key={entry.menuItemId}
              className={entry.featuredSpan ? "col-span-2 row-span-2" : "col-span-1 row-span-1"}
            >
              <button
                type="button"
                onClick={() => setSelectedEntry(entry)}
                aria-label={`Inspect ${entry.title}`}
                className="group relative w-full h-full rounded-3xl overflow-hidden border border-zinc-800 hover:border-pak-yellow/70 bg-zinc-900 text-left cursor-pointer shadow-xl transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
              >
                <Image
                  src={entry.image}
                  alt={entry.title}
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  sizes={
                    entry.featuredSpan
                      ? "(max-width: 768px) 100vw, 50vw"
                      : "(max-width: 768px) 50vw, 25vw"
                  }
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/15 pointer-events-none" />

                {/* Top Badge & Expand Icon */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                  <span className="bg-pak-yellow text-pak-black font-black text-[10px] sm:text-xs px-2.5 py-1 rounded-full shadow-md truncate">
                    {entry.tag}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-black/70 text-white border border-white/15 flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:bg-pak-yellow group-hover:text-pak-black transition-colors shrink-0">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>

                {/* Bottom Caption */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-10 space-y-1">
                  <h3
                    className={`font-display font-black text-white leading-tight group-hover:text-pak-yellow transition-colors ${
                      entry.featuredSpan ? "text-xl sm:text-2xl" : "text-sm sm:text-base"
                    }`}
                  >
                    {entry.title}
                  </h3>
                  {entry.featuredSpan && (
                    <p className="text-xs sm:text-sm text-zinc-200 line-clamp-2 max-w-md">
                      {entry.subtitle}
                    </p>
                  )}
                </div>
              </button>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>

        {/* Featured Antique Customer Reviews Strip */}
        <div className="pt-2 space-y-5">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-zinc-800 pt-8">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pak-yellow fill-pak-yellow" aria-hidden="true" />
                <h3 className="font-display font-black text-xl sm:text-2xl text-white">
                  Loved by Antiqueños
                </h3>
              </div>
              <a
                href="#contact"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-pak-yellow hover:underline"
              >
                <span>Rate your experience (1 - 10)</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </ScrollReveal>

          <ScrollStagger staggerDelay={0.07} className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {FEATURED_REVIEWS.map((review) => (
              <ScrollStaggerItem key={review.id} className="h-full">
                <article className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 h-full">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 bg-pak-yellow text-pak-black font-black text-xs px-2.5 py-0.5 rounded-full">
                        <Star className="w-3 h-3 fill-pak-black text-pak-black" aria-hidden="true" />
                        <span>{review.rating}</span>
                      </span>
                      <Quote className="w-5 h-5 text-zinc-600" aria-hidden="true" />
                    </div>
                    <p className="text-sm text-zinc-200 leading-relaxed font-medium">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-display font-black text-white block">
                        {review.guest}
                      </span>
                      <span className="text-[11px] text-zinc-400">{review.branch}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-800 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span className="truncate max-w-[140px]">{review.highlight}</span>
                    </span>
                  </div>
                </article>
              </ScrollStaggerItem>
            ))}
          </ScrollStagger>
        </div>
      </div>

      {/* Interactive Dish Lightbox Dialog */}
      <AnimatePresence>
        {selectedEntry && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedEntry(null);
            }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overscroll-contain"
          >
            <motion.div
              ref={lightboxRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="gallery-lightbox-title"
              tabIndex={-1}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              transition={shouldReduceMotion ? { duration: 0 } : PAK_SPRINGS.snappy}
              className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl focus:outline-hidden"
            >
              <div className="relative aspect-[16/10] w-full bg-zinc-900">
                <Image
                  src={selectedEntry.image}
                  alt={selectedEntry.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 520px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-black/30 pointer-events-none" />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setSelectedEntry(null)}
                  aria-label="Close dish preview"
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/80 hover:bg-pak-yellow text-white hover:text-pak-black border border-white/20 flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
                <span className="absolute bottom-3 left-4 bg-pak-yellow text-pak-black font-black text-xs px-3 py-1 rounded-full shadow">
                  {selectedEntry.tag}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <h3
                    id="gallery-lightbox-title"
                    className="font-display font-black text-2xl text-white"
                  >
                    {selectedEntry.title}
                  </h3>
                  <p className="text-sm text-zinc-300 mt-1 leading-relaxed">
                    {activeMatchedItem?.description || selectedEntry.subtitle}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleEntryAction(selectedEntry)}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-black text-sm py-3.5 px-5 rounded-xl cursor-pointer transition-transform active:scale-[0.98] min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {isSelectedSamgyup ? (
                      <>
                        <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Reserve Table (Set A/B/C)</span>
                      </>
                    ) : isSelectedUnliChicken ? (
                      <>
                        <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Reserve Seats ({resolveUnliPakCode(activeMatchedItem?.id)})</span>
                      </>
                    ) : isSelectedCustomizable ? (
                      <>
                        <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Customize Glaze &amp; Order • ₱{activeMatchedItem?.price}</span>
                      </>
                    ) : (
                      <>
                        <Bike className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Order via Delivery Rider • ₱{activeMatchedItem?.price}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEntry(null)}
                    className="inline-flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-bold text-xs px-4 py-3 rounded-xl border border-zinc-800 cursor-pointer min-h-[44px]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
