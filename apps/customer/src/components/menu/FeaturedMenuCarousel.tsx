"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion, type Variants } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  Bike,
  SlidersHorizontal,
  Play,
  Pause,
  Utensils,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import {
  isUnlimitedItem,
  resolveSamgyupSetCode,
  resolveUnliPakCode,
  type MenuItem,
  type MenuCategoryId,
} from "@pak-na-pak/shared";
import { useCart } from "@/context/CartContext";
import { SUGO_PACKAGING_FEE } from "@/data/storeData";

interface FeaturedDish {
  id: string;
  name: string;
  tag: string;
  category: string;
  price: number;
  origPrice: number;
  image: string;
  description: string;
  inStock: boolean;
  hasFlavorSelection?: boolean;
  hasPastaSelection?: boolean;
  sauceOptions?: string[];
  portion?: string;
  badge?: string;
  isBestSeller?: boolean;
  flavorHighlights: string[];
}

const FEATURED_DISHES: FeaturedDish[] = [
  {
    id: "pak-meal",
    name: "Full Pak Meal (2 pcs Chicken + Spaghetti + Rice)",
    tag: "Antique's #1 Bestseller",
    category: "ala-carte",
    price: 99,
    origPrice: 129,
    image: "/dishes/full-pak-meal-spaghetti.jpg",
    description:
      "2 pcs golden crispy fried chicken in your choice of signature glaze, paired with sweet-style meaty spaghetti, savory house gravy, and hot steamed rice.",
    inStock: true,
    hasFlavorSelection: true,
    hasPastaSelection: true,
    portion: "2 pcs Chicken + Spaghetti + Rice",
    badge: "₱99 Hit",
    isBestSeller: true,
    flavorHighlights: ["Garlic Parmesan", "Spicy Buffalo", "Honey Glazed"],
  },
  {
    id: "fried-chicken-chao-fan",
    name: "Fried Chicken Chao Fan",
    tag: "Wok-Fried Street Favorite",
    category: "chao-fan",
    price: 99,
    origPrice: 119,
    image: "/dishes/fried-chicken-chao-fan.jpg",
    description:
      "Wok-tossed seasoned rice infused with scrambled eggs, scallions, and soy aroma, topped with golden crispy glazed chicken fillet and steamed siomai.",
    inStock: true,
    hasFlavorSelection: true,
    portion: "Wok Rice + Glazed Fillet + Siomai",
    badge: "Wok Special",
    isBestSeller: true,
    flavorHighlights: ["Teriyaki", "Salted Egg", "Korean BBQ"],
  },
  {
    id: "wings-10pcs",
    name: "10 pcs Crispy Glazed Wings Box",
    tag: "Barkada Feast Box",
    category: "takeout-bundles",
    price: 299,
    origPrice: 349,
    image: "/dishes/bundle-10pcs-chicken.jpg",
    description:
      "10 crunchy, double-fried party wings tossed in up to 2 secret house glazes. Extra-crispy seasoned skin on the outside and juicy, tender chicken on the inside.",
    inStock: true,
    hasFlavorSelection: true,
    portion: "10 pcs Double-Fried Wings",
    badge: "Party Size",
    isBestSeller: true,
    flavorHighlights: ["Spicy Buffalo", "Garlic Parmesan", "Chili Cheese"],
  },
  {
    id: "sizzling-sisig",
    name: "Sizzling Pork Sisig Hot Plate",
    tag: "Sizzling Comfort Food",
    category: "sizzling",
    price: 99,
    origPrice: 125,
    image: "/dishes/sizzling-sisig.jpg",
    description:
      "Hot cast-iron plate of minced crispy pork cheeks tossed with onions, zesty calamansi, spicy finger chilis, creamy mayonnaise, and a fresh egg with hot rice.",
    inStock: true,
    sauceOptions: ["Extra Calamansi", "Chili Garlic Oil", "Savory Gravy"],
    portion: "Cast-Iron Plate + Fresh Egg + Rice",
    badge: "Sizzler Hit",
    isBestSeller: true,
    flavorHighlights: ["Savory Gravy", "Calamansi Zing", "Chili Kick"],
  },
  {
    id: "samgyup-set-b",
    name: "Unlimited Samgyupsal Feast (Set B)",
    tag: "Authentic Korean Grill",
    category: "samgyupsal",
    price: 299,
    origPrice: 349,
    image: "/dishes/samgyup-table-spread.jpg",
    description:
      "All-you-can-eat tender pork belly, marinated beef cuts, and chicken fillets with 8 Korean banchan side dishes, warm melted cheese dip, and hot rice for 2 full hours.",
    inStock: true,
    portion: "Pork + Beef + 8 Sides + Melted Cheese",
    badge: "2 Hrs All-You-Can-Eat • Dine-In Only",
    isBestSeller: true,
    flavorHighlights: ["Set A • ₱249/hd", "Set B • ₱299/hd", "Set C • ₱499/hd"],
  },
  {
    id: "cheesy-fries",
    name: "Loaded Cheesy Bacon Fries",
    tag: "Ultimate Barkada Snack",
    category: "snacks",
    price: 99,
    origPrice: 120,
    image: "/dishes/loaded-cheesy-fries.jpg",
    description:
      "Golden shoestring potatoes fried to a crisp, seasoned with special spices and generously smothered in velvety warm cheddar sauce and savory bacon bits.",
    inStock: true,
    portion: "Generous Sharing Basket",
    badge: "Cheesy Hit",
    isBestSeller: true,
    flavorHighlights: ["Warm Cheddar", "Smoky BBQ", "Crispy Bacon"],
  },
  {
    id: "chicken-burger",
    name: "Giant Crispy Pak Chicken Burger",
    tag: "Handcrafted Sandwich",
    category: "snacks",
    price: 99,
    origPrice: 129,
    image: "/dishes/chicken-pak-burger.jpg",
    description:
      "Extra-large fried chicken fillet glazed in sweet soy garlic, stacked with fresh crisp lettuce, sliced ripe tomatoes, and zesty secret dressing on a toasted brioche bun.",
    inStock: true,
    portion: "Jumbo Crispy Burger + Fries",
    badge: "Burger Hit",
    isBestSeller: true,
    flavorHighlights: ["Brioche Bun", "Sweet Soy Glaze", "Special Sauce"],
  },
  {
    id: "shanghai-chao-fan",
    name: "Shanghai Pork Chao Fan",
    tag: "Crispy & Savory Combo",
    category: "chao-fan",
    price: 99,
    origPrice: 119,
    image: "/dishes/shanghai-chao-fan.jpg",
    description:
      "Fragrant wok-fried rice blended with egg and green peas, served alongside 4 pcs of crispy pork lumpia shanghai, sweet chili dipping sauce, and garlic chili oil.",
    inStock: true,
    portion: "Wok Chao Fan + 4 pcs Lumpiang Shanghai",
    badge: "Sulit Combo",
    isBestSeller: true,
    flavorHighlights: ["Sweet Chili Sauce", "Garlic Chili Oil", "Egg Fried Rice"],
  },
];

// Snappy spring physics for smooth, non-sluggish interactions
const SPRING_TRANSITION = {
  type: "spring",
  stiffness: 320,
  damping: 28,
} as const;

// Stagger variants for the active card's content reveal
const contentContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.08,
    },
  },
};

const contentItemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SPRING_TRANSITION,
  },
};

export default function FeaturedMenuCarousel() {
  const { openCustomizer, openDeliveryModal, openReservationModal } = useCart();
  const shouldReduceMotion = useReducedMotion();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Touch and drag coordinates
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchDeltaX, setTouchDeltaX] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalSlides = FEATURED_DISHES.length;
  const currentDish = FEATURED_DISHES[currentIndex];

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (index: number) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  // Autoplay with hover & focus pause (UI/UX Pro Max Motion Principle)
  useEffect(() => {
    if (!isPlaying || isHovered || isFocused || shouldReduceMotion) {
      return;
    }

    const interval = setInterval(() => {
      nextSlide();
    }, 4800);

    return () => clearInterval(interval);
  }, [isPlaying, isHovered, isFocused, shouldReduceMotion, nextSlide]);

  // Touch event handlers for mobile swiping
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchDeltaX(0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    setTouchDeltaX(e.touches[0].clientX - touchStartX);
  };

  const handleTouchEnd = () => {
    if (touchStartX === null) return;
    const swipeThreshold = 45;
    if (touchDeltaX < -swipeThreshold) {
      nextSlide();
    } else if (touchDeltaX > swipeThreshold) {
      prevSlide();
    }
    setTouchStartX(null);
    setTouchDeltaX(0);
  };

  const handleItemOrder = (dish: FeaturedDish) => {
    if (dish.category === "samgyupsal") {
      openReservationModal(
        "san-jose",
        "Unlimited Samgyupsal Grill",
        resolveSamgyupSetCode(dish.id)
      );
      return;
    }

    if (isUnlimitedItem(dish)) {
      openReservationModal(
        "san-jose",
        "Unlimited Chicken & Rice",
        undefined,
        resolveUnliPakCode(dish.id)
      );
      return;
    }

    const isCustomizable =
      Boolean(dish.hasFlavorSelection) ||
      Boolean(dish.hasPastaSelection) ||
      Boolean(dish.sauceOptions && dish.sauceOptions.length > 0);

    const menuItem: MenuItem = {
      id: dish.id,
      name: dish.name,
      category: dish.category as MenuCategoryId,
      price: dish.price,
      image: dish.image,
      description: dish.description,
      inStock: dish.inStock,
      hasFlavorSelection: dish.hasFlavorSelection,
      hasPastaSelection: dish.hasPastaSelection,
      sauceOptions: dish.sauceOptions,
      portion: dish.portion,
      badge: dish.badge,
      isBestSeller: dish.isBestSeller,
    };

    if (isCustomizable) {
      openCustomizer(menuItem);
    } else {
      openDeliveryModal({
        items: [
          {
            name: dish.name,
            price: dish.price,
            quantity: 1,
            details: dish.portion,
          },
        ],
        total: dish.price,
        packagingFee: SUGO_PACKAGING_FEE,
      });
    }
  };

  const handleSelectFlavor = (dish: FeaturedDish, flavor: string) => {
    if (dish.category === "samgyupsal") {
      openReservationModal(
        "san-jose",
        "Unlimited Samgyupsal Grill",
        resolveSamgyupSetCode(flavor)
      );
      return;
    }

    if (isUnlimitedItem(dish)) {
      openReservationModal(
        "san-jose",
        "Unlimited Chicken & Rice",
        undefined,
        resolveUnliPakCode(flavor)
      );
      return;
    }

    const isCustomizable =
      Boolean(dish.hasFlavorSelection) ||
      Boolean(dish.hasPastaSelection) ||
      Boolean(dish.sauceOptions && dish.sauceOptions.length > 0);

    const menuItem: MenuItem = {
      id: dish.id,
      name: dish.name,
      category: dish.category as MenuCategoryId,
      price: dish.price,
      image: dish.image,
      description: dish.description,
      inStock: dish.inStock,
      hasFlavorSelection: dish.hasFlavorSelection,
      hasPastaSelection: dish.hasPastaSelection,
      sauceOptions: dish.sauceOptions,
      portion: dish.portion,
      badge: dish.badge,
      isBestSeller: dish.isBestSeller,
    };

    if (dish.hasFlavorSelection) {
      openCustomizer(menuItem, { flavor });
    } else if (dish.sauceOptions && dish.sauceOptions.length > 0) {
      const matchedSauce =
        dish.sauceOptions.find((s) =>
          s.toLowerCase().includes(flavor.split(" ")[0].toLowerCase())
        ) || dish.sauceOptions[0];
      openCustomizer(menuItem, { sauce: matchedSauce });
    } else if (isCustomizable) {
      openCustomizer(menuItem);
    } else {
      openDeliveryModal({
        items: [
          {
            name: dish.name,
            price: dish.price,
            quantity: 1,
            details: `${dish.portion || ""} (${flavor})`.trim(),
          },
        ],
        total: dish.price,
        packagingFee: SUGO_PACKAGING_FEE,
      });
    }
  };

  // 3D Perspective Card Slide Variants
  const cardSlideVariants: Variants = {
    enter: (dir: number) => ({
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.94,
      rotateY: shouldReduceMotion ? 0 : dir > 0 ? 12 : -12,
      x: shouldReduceMotion ? 0 : dir > 0 ? 40 : -40,
    }),
    center: {
      opacity: 1,
      scale: 1,
      rotateY: 0,
      x: 0,
      transition: SPRING_TRANSITION,
    },
    exit: (dir: number) => ({
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.94,
      rotateY: shouldReduceMotion ? 0 : dir > 0 ? -12 : 12,
      x: shouldReduceMotion ? 0 : dir > 0 ? -40 : 40,
      transition: { duration: 0.22, ease: "easeInOut" as const },
    }),
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Signature Dishes 3D Carousel"
      aria-live={isPlaying && !isHovered && !isFocused ? "off" : "polite"}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={() => setIsFocused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          nextSlide();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          prevSlide();
        }
      }}
      className="relative w-full overflow-x-clip select-none"
    >
      {/* Top Header & Tactile Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-pak-yellow bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-full shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 fill-pak-yellow" />
            <span>Interactive 3D Specialties</span>
          </span>
          <h3 className="font-display font-black text-2xl sm:text-3xl text-pak-black tracking-tight mt-1">
            Featured Specialties Carousel
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600">
            Swipe or use controls to explore Antique&apos;s top picks in 3D perspective.
          </p>
        </div>

        {/* Tactile Control Buttons with Spring Feedback */}
        <div className="flex items-center gap-2">
          {/* Pause / Play Toggle Button */}
          <motion.button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            aria-label={isPlaying ? "Pause auto-rotation" : "Start auto-rotation"}
            className="w-11 h-11 rounded-xl bg-white border border-zinc-300 hover:border-pak-yellow hover:bg-zinc-50 text-zinc-800 flex items-center justify-center transition-colors cursor-pointer shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-zinc-700" />
            ) : (
              <Play className="w-4 h-4 text-amber-600 fill-amber-600" />
            )}
          </motion.button>

          {/* Previous Slide Button */}
          <motion.button
            type="button"
            onClick={prevSlide}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Previous specialty dish"
            className="w-11 h-11 rounded-xl bg-white border border-zinc-300 hover:border-pak-yellow hover:bg-zinc-50 text-zinc-800 flex items-center justify-center transition-colors cursor-pointer shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </motion.button>

          {/* Next Slide Button */}
          <motion.button
            type="button"
            onClick={nextSlide}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Next specialty dish"
            className="w-11 h-11 rounded-xl bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black flex items-center justify-center transition-colors cursor-pointer shadow-md font-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </motion.button>
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ perspective: 1200 }}
        className="relative w-full py-2 overflow-hidden min-h-[460px] sm:min-h-[380px]"
      >
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={currentDish.id}
            custom={direction}
            variants={cardSlideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -40 || info.velocity.x < -250) {
                nextSlide();
              } else if (info.offset.x > 40 || info.velocity.x > 250) {
                prevSlide();
              }
            }}
            className="w-full cursor-grab active:cursor-grabbing"
          >
            <div className="bg-white rounded-3xl border border-zinc-200/90 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-0 relative group">
              {/* Visual Media Column (5 cols) with Uncropped Poster Artwork */}
              <div className="md:col-span-5 relative aspect-[16/10] sm:aspect-[4/3] md:aspect-auto min-h-[260px] sm:min-h-[340px] bg-[#F6D365] overflow-hidden flex items-center justify-center">
                <Image
                  src={currentDish.image}
                  alt={currentDish.name}
                  fill
                  priority
                  className="object-contain object-center p-2 sm:p-3 group-hover:scale-105 transition-transform duration-500 ease-out"
                  sizes="(max-width: 768px) 100vw, 500px"
                />

                {/* Subtle Slide Position Badge in Corner */}
                <div className="absolute top-3 right-3 z-10 pointer-events-none">
                  <span className="bg-zinc-900/90 text-pak-yellow font-black text-xs px-2.5 py-1 rounded-full border border-pak-yellow/40 shadow-xs">
                    #{currentIndex + 1} of {totalSlides}
                  </span>
                </div>
              </div>

              {/* Content & Ordering Column (7 cols) with Staggered Entrance */}
              <motion.div
                variants={contentContainerVariants}
                initial="hidden"
                animate="visible"
                className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <motion.div variants={contentItemVariants} className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full inline-block">
                        {currentDish.tag}
                      </span>
                      <h4 className="font-display font-black text-2xl sm:text-3xl text-pak-black tracking-tight leading-tight mt-1 group-hover:text-amber-700 transition-colors">
                        {currentDish.name}
                      </h4>
                    </div>

                    {/* Stationary Price Anchor (Visual Anchor Rule) */}
                    <div className="text-right shrink-0">
                      <span className="text-xs text-zinc-600 block font-bold">Price</span>
                      <span className="font-display font-black text-3xl sm:text-4xl text-pak-black leading-none">
                        ₱{currentDish.price}
                      </span>
                      {currentDish.origPrice > currentDish.price && (
                        <span className="text-xs text-zinc-600 line-through block mt-0.5 font-bold">
                          ₱{currentDish.origPrice}
                        </span>
                      )}
                    </div>
                  </motion.div>

                  <motion.p variants={contentItemVariants} className="text-sm text-zinc-600 leading-relaxed font-medium">
                    {currentDish.description}
                  </motion.p>

                  {/* Flavor Chips & Ingredients */}
                  <motion.div variants={contentItemVariants} className="space-y-2 pt-1">
                    <div className="flex flex-wrap gap-2 text-xs font-extrabold">
                      {currentDish.category === "samgyupsal" && (
                        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-xl">
                          <Calendar className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                          <span>Dine-In Only • Table Reservation (Set A / B / C)</span>
                        </span>
                      )}
                      {currentDish.hasFlavorSelection && (
                        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-xl">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                          <span>Choice of 12 Chicken Glazes</span>
                        </span>
                      )}
                      {currentDish.hasPastaSelection && (
                        <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-900 border border-orange-200 px-3 py-1 rounded-xl">
                          <Utensils className="w-3.5 h-3.5 text-orange-600" aria-hidden="true" />
                          <span>Spaghetti or Carbonara Pasta</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-zinc-600 font-bold">
                        {currentDish.category === "samgyupsal"
                          ? "Choose Set (Dine-In Only):"
                          : "Popular Flavors:"}
                      </span>
                      {currentDish.flavorHighlights.map((flavor) => (
                        <button
                          key={flavor}
                          type="button"
                          onClick={() => handleSelectFlavor(currentDish, flavor)}
                          title={
                            currentDish.category === "samgyupsal"
                              ? `Reserve table with ${flavor}`
                              : `Click to order with ${flavor} glaze`
                          }
                          className="text-[11px] bg-zinc-100 hover:bg-amber-100 text-zinc-800 hover:text-amber-950 font-bold px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:border-amber-300 transition-colors cursor-pointer active:scale-95 min-h-[34px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-600"
                        >
                          {flavor}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* Tactile Primary Order CTA Button with Sheen Sweep */}
                <motion.div variants={contentItemVariants} className="pt-3 border-t border-zinc-100">
                  <motion.button
                    type="button"
                    onClick={() => handleItemOrder(currentDish)}
                    disabled={!currentDish.inStock}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.01 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    className={`relative w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-black text-sm transition-all cursor-pointer min-h-[48px] overflow-hidden group shadow-lg ${
                      currentDish.inStock
                        ? "bg-pak-black hover:bg-zinc-800 text-white hover:text-pak-yellow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow focus-visible:ring-offset-2"
                        : "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                    }`}
                  >
                    {/* Animated Shiny Sheen Sweep on Hover */}
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />

                    {currentDish.category === "samgyupsal" || isUnlimitedItem(currentDish) ? (
                      <Calendar className="w-4 h-4 text-pak-yellow shrink-0 stroke-[2.4] transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                    ) : currentDish.hasFlavorSelection || currentDish.hasPastaSelection ? (
                      <SlidersHorizontal className="w-4 h-4 text-pak-yellow shrink-0 stroke-[2.4] transition-transform duration-200 group-hover:rotate-45" aria-hidden="true" />
                    ) : (
                      <Bike className="w-4 h-4 text-pak-yellow shrink-0 stroke-[2.4] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                    )}

                    <span className="relative z-10">
                      {currentDish.inStock
                        ? currentDish.category === "samgyupsal"
                          ? `Reserve Seats (Pick Set A/B/C) • ₱${currentDish.price}/hd`
                          : isUnlimitedItem(currentDish)
                          ? `Reserve Seats (${resolveUnliPakCode(currentDish.id)}) • ₱${currentDish.price}/hd`
                          : currentDish.hasFlavorSelection || currentDish.hasPastaSelection
                          ? `Customize Glaze & Order • ₱${currentDish.price}`
                          : `Order via Delivery Rider • ₱${currentDish.price}`
                        : "Sold Out Today"}
                    </span>
                  </motion.button>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Centered Controls Container: Pagination Dots & Progress Bar */}
      <div className="w-full flex flex-col items-center justify-center gap-3 mt-6">
        {/* Tactile Pagination Indicators Morphed with Layout Animation */}
        <div className="flex items-center justify-center gap-2">
          {FEATURED_DISHES.map((_, dotIdx) => {
            const isActive = dotIdx === currentIndex;
            return (
              <motion.button
                key={dotIdx}
                type="button"
                onClick={() => goToSlide(dotIdx)}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                layout
                transition={SPRING_TRANSITION}
                aria-label={`Jump to slide ${dotIdx + 1}`}
                className={`h-2.5 rounded-full transition-colors cursor-pointer ${
                  isActive
                    ? "w-8 bg-pak-yellow shadow-xs"
                    : "w-2.5 bg-zinc-300 hover:bg-zinc-400"
                }`}
              />
            );
          })}
        </div>

        {/* Autoplay Progress Timer Bar */}
        <div className="w-48 sm:w-64 h-1 bg-zinc-200/90 rounded-full overflow-hidden">
          <motion.div
            key={currentIndex + (isPlaying && !isHovered && !isFocused && !shouldReduceMotion ? "-play" : "-pause")}
            initial={{ width: "0%" }}
            animate={{ width: isPlaying && !isHovered && !isFocused && !shouldReduceMotion ? "100%" : "0%" }}
            transition={{
              duration: 4.8,
              ease: "linear",
            }}
            className="h-full bg-pak-yellow rounded-full"
          />
        </div>
      </div>
    </div>
  );
}