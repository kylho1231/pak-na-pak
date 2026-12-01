"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ShoppingBag,
  Menu as MenuIcon,
  X,
  Phone,
  MessageCircle,
  FileText,
  Clock,
  MapPin,
  Bike,
  Calendar,
  User as UserIcon,
  LogOut,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { STORE_INFO } from "@/data/storeData";
import { ScrollProgressBar } from "@/components/ui/ScrollMotion";

export default function Navbar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartCount, cartTotal, setIsCartOpen, openScanModal, openDeliveryModal, openReservationModal } = useCart();
  const { user, openAuthModal, signOutUser } = useCustomerAuth();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Menu", href: "/menu" },
    { label: "Best Sellers", href: "/best-sellers" },
    { label: "Unlimited", href: "/unlimited" },
    { label: "Samgyupsal", href: "/samgyupsal" },
    { label: "Location", href: "/location" },
  ];

  const mobileNavLinks = [
    { label: "Home", href: "/" },
    { label: "Menu", href: "/menu" },
    { label: "Best Sellers", href: "/best-sellers" },
    { label: "Unlimited Meals", href: "/unlimited" },
    { label: "Samgyupsal Grill", href: "/samgyupsal" },
    { label: "Location & Table Map", href: "/location" },
  ];

  return (
    <header
      className={`${
        isHomePage ? "fixed top-0 left-0 right-0" : "sticky top-0"
      } z-50 w-full max-w-full overflow-x-clip transition-all duration-300`}
    >
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {cartCount} {cartCount === 1 ? "item" : "items"} in order bag
      </span>
      {/* Top Notification Strip */}
      <div className="bg-black/70 backdrop-blur-md text-white text-xs font-medium py-1.5 px-2.5 sm:px-4 border-b border-white/10 w-full overflow-x-clip">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-pak-yellow font-semibold text-[11px] sm:text-xs truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
              <span className="truncate">Open Now in San Jose, Antique</span>
            </span>
            <span className="hidden md:inline text-zinc-500">|</span>
            <span className="hidden md:inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-pak-yellow" />
              10:00 AM - 9:00 PM Daily
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => openScanModal(0)}
              className="text-pak-yellow hover:text-white transition-colors flex items-center gap-1 text-[11px] sm:text-xs cursor-pointer font-medium whitespace-nowrap"
              aria-label="View original physical menu scans"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="underline underline-offset-2">Original Menu Scans</span>
            </button>
            <span className="text-zinc-700 hidden sm:inline">|</span>
            <a
              href={`tel:${STORE_INFO.contactNumber}`}
              className="hidden sm:flex items-center gap-1 text-zinc-300 hover:text-pak-yellow transition-colors whitespace-nowrap"
            >
              <Phone className="w-3 h-3 text-pak-yellow" />
              <span>{STORE_INFO.contactNumber}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav
        aria-label="Primary navigation"
        className={`w-full max-w-full overflow-x-clip bg-black/70 backdrop-blur-md text-white transition-all duration-300 ${
          isScrolled
            ? "shadow-xl border-b border-pak-yellow/25 py-2.5"
            : "border-b border-white/10 py-3"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-2">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-pak-yellow rounded-lg p-1 shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-pak-yellow overflow-hidden flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200 shrink-0 ring-1 ring-white/15">
              <Image
                src="/logo.png"
                alt="Pak na Pak logo"
                width={40}
                height={40}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black tracking-tight text-lg sm:text-xl text-white group-hover:text-pak-yellow transition-colors whitespace-nowrap">
                  Pak na Pak
                </span>
                <span className="hidden min-[400px]:inline-block bg-pak-yellow text-pak-black font-extrabold text-[10px] uppercase px-1.5 py-0.5 rounded tracking-wide shrink-0">
                  Antique
                </span>
              </div>
              <span className="text-[11px] text-zinc-300 font-medium tracking-tight -mt-0.5 hidden sm:block whitespace-nowrap">
                Sulit sa Sarap. Busog Ka.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links with spring pill & tap animation */}
          <div className="hidden lg:flex items-center gap-1 text-[13px] xl:text-sm font-bold text-zinc-100 bg-white/5 border border-white/10 p-1 rounded-2xl">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <motion.div
                  key={link.href}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                  whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                  className="relative"
                >
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative z-10 inline-flex items-center px-2.5 xl:px-3 py-1.5 rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-pak-yellow ${
                      isActive
                        ? "text-pak-black font-black"
                        : "text-zinc-100 hover:text-pak-yellow"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 30 }
                        }
                        className="absolute inset-0 bg-pak-yellow rounded-xl -z-10 shadow-md"
                      />
                    )}
                    <span>{link.label}</span>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Customer Account Sign-In / Signed-In Pill */}
            {user ? (
              <button
                type="button"
                onClick={() => signOutUser()}
                className="hidden lg:inline-flex items-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-extrabold px-2.5 py-2 rounded-xl transition-colors cursor-pointer border border-emerald-500/35 whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow min-h-[44px]"
                aria-label={`Signed in as ${user.displayName}. Click to sign out`}
                title={`${user.email} — Click to sign out`}
              >
                <UserIcon className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span className="max-w-[96px] truncate">{user.displayName.split(" ")[0]}</span>
                <LogOut className="w-3 h-3 opacity-75" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                className="hidden lg:inline-flex items-center gap-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-100 text-xs font-extrabold px-2.5 py-2 rounded-xl transition-colors cursor-pointer border border-white/15 hover:border-pak-yellow whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow min-h-[44px]"
                aria-label="Sign in or create account"
              >
                <UserIcon className="w-3.5 h-3.5 text-pak-yellow" aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )}

            {/* Table Reservation Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openReservationModal()}
              className="hidden lg:inline-flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-pak-yellow text-xs font-extrabold px-2.5 py-2 rounded-xl transition-colors cursor-pointer border border-amber-500/40 hover:border-pak-yellow whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow min-h-[44px]"
              aria-label="Reserve a Table"
            >
              <Calendar className="w-3.5 h-3.5 stroke-[2.4]" aria-hidden="true" />
              <span>Reserve</span>
              <span className="hidden 2xl:inline">Table</span>
            </motion.button>

            {/* Direct Delivery Riders Contact */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openDeliveryModal()}
              className="hidden sm:inline-flex items-center gap-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-white text-xs font-extrabold px-2.5 sm:px-3 py-2 rounded-xl transition-colors cursor-pointer border border-white/15 hover:border-pak-yellow whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-pak-yellow min-h-[44px]"
              aria-label="Contact Antique Delivery Riders"
              title="Delivery Riders (Mr. Cartman, SUGO, ErrandPro)"
            >
              <Bike className="w-4 h-4 text-pak-yellow stroke-[2.2]" />
              <span className="hidden 2xl:inline">Delivery</span>
              <span>Riders</span>
            </motion.button>

            {/* Quick Messenger Link */}
            <a
              href={STORE_INFO.messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center justify-center gap-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-white text-xs font-bold px-2.5 py-2 rounded-xl transition-colors cursor-pointer border border-white/15 hover:border-pak-yellow whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-pak-yellow min-w-[44px] min-h-[44px]"
              aria-label="Chat on Facebook Messenger"
              title="Chat on Facebook Messenger"
            >
              <MessageCircle className="w-4 h-4 text-pak-yellow" />
              <span className="hidden 2xl:inline">Messenger</span>
            </a>

            {/* Cart / Order Bag Button */}
            <motion.button
              whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-xs sm:text-sm px-2.5 sm:px-3.5 py-2 rounded-xl shadow-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-pak-yellow min-h-[44px]"
              aria-label={`Open order bag with ${cartCount} items, total ₱${cartTotal}`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Bag</span>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={shouldReduceMotion ? false : { scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 20 }}
                  className="bg-pak-black text-pak-yellow font-black text-xs px-2 py-0.5 rounded-full shrink-0"
                >
                  {cartCount}
                </motion.span>
              )}
              {cartTotal > 0 && (
                <span className="hidden md:inline font-black text-xs bg-black/10 px-1.5 py-0.5 rounded shrink-0">
                  ₱{cartTotal}
                </span>
              )}
            </motion.button>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-pak-yellow transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow shrink-0"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <MenuIcon className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="lg:hidden bg-pak-black border-t border-zinc-800 px-4 pt-3 pb-6 overflow-hidden"
            >
              <div className="flex flex-col space-y-1">
                {mobileNavLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`px-3 py-2.5 rounded-lg text-base font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-pak-yellow text-pak-black font-black"
                          : "text-zinc-200 hover:text-pak-black hover:bg-pak-yellow"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                <div className="pt-4 border-t border-zinc-800 flex flex-col gap-2">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        signOutUser();
                      }}
                      className="w-full min-h-[44px] flex items-center justify-between gap-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 font-bold text-sm py-2.5 px-4 rounded-xl border border-emerald-500/35 cursor-pointer"
                    >
                      <span className="truncate">Signed in: {user.displayName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-300 shrink-0">
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sign Out</span>
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        openAuthModal("signin");
                      }}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-pak-yellow font-extrabold py-2.5 px-4 rounded-xl border border-white/15 cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4" aria-hidden="true" />
                      <span>Sign In / Create Account</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openReservationModal();
                    }}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 hover:from-amber-500/30 hover:to-yellow-500/30 text-pak-yellow font-extrabold py-2.5 px-4 rounded-xl border border-amber-500/40 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>Reserve a Table</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openScanModal(0);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold py-2.5 px-4 rounded-xl cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-pak-yellow" />
                    <span>View Original Menu Cards</span>
                  </button>

                  <a
                    href={STORE_INFO.messengerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-pak-yellow text-pak-black font-extrabold py-2.5 px-4 rounded-xl cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Message Us on Facebook</span>
                  </a>

                  <div className="mt-2 text-center text-xs text-zinc-400 flex items-center justify-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-pak-yellow" />
                    <span>San Jose de Buenavista, Antique</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      <ScrollProgressBar />
    </header>
  );
}
