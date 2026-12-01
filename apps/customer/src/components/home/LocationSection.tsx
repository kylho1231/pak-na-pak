"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Calendar,
  Users,
  Check,
  Send,
  Sparkles,
  Star,
  ThumbsUp,
  ExternalLink,
  Navigation,
  MessageSquare,
  Share2,
  AlertCircle,
  CheckCircle2,
  Flame,
  Mail,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import CustomerReservationAuthGate from "@/components/auth/CustomerReservationAuthGate";
import { submitCustomerReservation } from "@/lib/reservationsService";
import {
  useSanJoseFloorMapState,
  useUserLiveReservations,
} from "@/lib/floorMapService";
import { STORE_BRANCHES, STORE_INFO } from "@/data/storeData";
import {
  buildReservationMessengerText,
  formatSamgyupDiningLabel,
  formatUnliPakDiningLabel,
  getLocalIsoDate,
  getSamgyupSetDetail,
  getUnliPakDetail,
  RESERVATION_TIME_SLOTS,
  type SamgyupSetCode,
  type UnliPakCode,
} from "@pak-na-pak/shared";
import SanJoseFloorMap from "@/components/reservation/SanJoseFloorMap";
import TableDiningActionPanel, {
  type TableDiningMode,
} from "@/components/reservation/TableDiningActionPanel";
import MyReservationsCard from "@/components/reservation/MyReservationsCard";
import { ScrollReveal } from "@/components/ui/ScrollMotion";
import { BranchInfo } from "@/types";

interface CustomerReview {
  id: string;
  branchId: "san-jose" | "sibalom";
  name: string;
  rating: number; // 1 to 10
  tags: string[];
  comment: string;
  date: string;
}

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    branchId: "san-jose",
    name: "Althea M. (San Jose)",
    rating: 10,
    tags: ["Crispy Fried Chicken", "Super Sulit ₱99"],
    comment: "Ang sarap ng Garlic Parm at Carbonara! Best ₱99 combo sa San Jose Antique.",
    date: "Yesterday",
  },
  {
    id: "rev-2",
    branchId: "san-jose",
    name: "Mark & Barkada",
    rating: 10,
    tags: ["Best Unli Samgyup", "Friendly Staff"],
    comment: "Super enjoy sa unli samgyup with cheese dip and soju! Sulit sobra ang Set B.",
    date: "2 days ago",
  },
  {
    id: "rev-3",
    branchId: "sibalom",
    name: "Rhea Mae C.",
    rating: 10,
    tags: ["Siomai Chao Fan", "Fast Rider Delivery"],
    comment: "Sobrang saya may Pak na Pak na dito sa Sibalom! Mainit pa ang deliver ng rider.",
    date: "3 days ago",
  },
];

const COMPLIMENT_TAGS = [
  "Crispy Fried Chicken",
  "Best Unli Samgyup",
  "Rich Pasta Carbonara",
  "Siomai Chao Fan",
  "Sizzling Sisig",
  "Fast Rider Delivery",
  "Super Sulit ₱99",
  "Friendly Staff",
];

export default function LocationSection() {
  const [selectedBranchId, setSelectedBranchId] = useState<"san-jose" | "sibalom">("san-jose");
  const [activeTab, setActiveTab] = useState<"rate" | "reserve">("rate");
  const shouldReduceMotion = useReducedMotion();

  const currentBranch: BranchInfo =
    STORE_BRANCHES.find((b) => b.id === selectedBranchId) || STORE_BRANCHES[0];

  // 1-10 Rating Form State
  const [score, setScore] = useState<number>(10);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "Crispy Fried Chicken",
    "Super Sulit ₱99",
  ]);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewsList, setReviewsList] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [isRatingSubmitted, setIsRatingSubmitted] = useState(false);

  const { openReservationModal } = useCart();
  const { user, updateSavedContact } = useCustomerAuth();

  // Table Reservation Form State
  const [formData, setFormData] = useState<{
    fullName: string;
    phone: string;
    partySize: string;
    date: string;
    time: string;
    diningType: TableDiningMode;
    samgyupSet: SamgyupSetCode;
    unliPackage: UnliPakCode;
    tableId?: string;
    selectedDishNames: string[];
    notes: string;
  }>({
    fullName: "",
    phone: "",
    partySize: "4",
    date: "",
    time: "06:00 PM (Dinner Rush)",
    diningType: "samgyupsal",
    samgyupSet: "Set B",
    unliPackage: "Unli Pak B",
    tableId: undefined,
    selectedDishNames: [],
    notes: "",
  });
  const [todayDate, setTodayDate] = useState("");
  const [isReserveSubmitted, setIsReserveSubmitted] = useState(false);
  const [reservationRefCode, setReservationRefCode] = useState("");
  const [submittedTableLabel, setSubmittedTableLabel] = useState<string | undefined>(undefined);
  const [submittedMenuSelection, setSubmittedMenuSelection] = useState<string | undefined>(undefined);
  const [reserveError, setReserveError] = useState<string | null>(null);
  const [isReserving, setIsReserving] = useState(false);

  useEffect(() => {
    const today = getLocalIsoDate();
    setTodayDate(today);
    setFormData((prev) => (prev.date ? prev : { ...prev, date: today }));
  }, []);

  const numericInlineGuests = /^[1-9]\d*$/.test(formData.partySize.trim())
    ? Number(formData.partySize)
    : 1;
  const effectiveInlineDate = formData.date || todayDate;

  const floorState = useSanJoseFloorMapState({
    branchId: selectedBranchId,
    date: effectiveInlineDate,
    time: formData.time,
    guestCount: numericInlineGuests,
  });
  const liveUserReservations = useUserLiveReservations(user?.uid);
  const selectedTable = floorState.tables.find((t) => t.id === formData.tableId);

  useEffect(() => {
    if (selectedBranchId !== "san-jose") {
      if (formData.tableId) {
        setFormData((prev) => ({ ...prev, tableId: undefined }));
      }
      return;
    }
    if (!formData.tableId) return;
    const match = floorState.tables.find((t) => t.id === formData.tableId);
    if (match && !match.isAvailable) {
      setFormData((prev) => ({ ...prev, tableId: undefined }));
    }
  }, [selectedBranchId, formData.tableId, floorState.tables]);

  useEffect(() => {
    if (!user) return;
    setFormData((prev) => ({
      ...prev,
      fullName: prev.fullName || user.displayName || "",
      phone: prev.phone || user.phone || "",
    }));
    setReserveError(null);
  }, [user]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const getScoreInfo = (val: number) => {
    if (val === 10) return { text: "10/10 — Pak na Pak sa Sarap! (Super Sulit)", tone: "fire" as const };
    if (val === 9) return { text: "9/10 — Namit Guid! Highly Recommended", tone: "star" as const };
    if (val === 8) return { text: "8/10 — Busog & Very Satisfied", tone: "thumb" as const };
    if (val === 7) return { text: "7/10 — Good Food & Great Value", tone: "check" as const };
    if (val === 6) return { text: "6/10 — Satisfactory Experience", tone: "check" as const };
    if (val === 5) return { text: "5/10 — Average Experience", tone: "alert" as const };
    return { text: "1-4/10 — Needs Improvement (Tell us below)", tone: "alert" as const };
  };

  const handleRateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim()) return;

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#FFC700", "#111111", "#F59E0B"],
      });
    } catch {
      // Ignore
    }

    const newRev: CustomerReview = {
      id: `rev-${Date.now()}`,
      branchId: selectedBranchId,
      name: reviewerName.trim(),
      rating: score,
      tags: selectedTags,
      comment: reviewComment.trim(),
      date: "Just now",
    };

    setReviewsList([newRev, ...reviewsList]);
    setIsRatingSubmitted(true);
  };

  const handleReserveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReserveError(null);

    if (!user) {
      setReserveError(
        "Please sign in with Google or your email account above to complete your reservation."
      );
      return;
    }

    if (selectedBranchId === "san-jose" && !selectedTable) {
      setReserveError(
        floorState.availableCount === 0
          ? "No open tables match this date, time, and guest count at San Jose Main. Try another time slot or adjust guest count."
          : "Please select an available table on the San Jose floor map below before submitting."
      );
      return;
    }

    const isSamgyupDining = formData.diningType === "samgyupsal";
    const isUnliChickenDining = formData.diningType === "unlimited";
    const selectedSetDetail = getSamgyupSetDetail(formData.samgyupSet);
    const selectedUnliDetail = getUnliPakDetail(formData.unliPackage);
    const diningPreferenceLabel = isSamgyupDining
      ? formatSamgyupDiningLabel(formData.samgyupSet)
      : isUnliChickenDining
      ? formatUnliPakDiningLabel(formData.unliPackage)
      : "Ala Carte / Others in the Menu";
    const menuSelection =
      formData.diningType === "alacarte" && formData.selectedDishNames.length > 0
        ? formData.selectedDishNames.join(", ")
        : undefined;

    const chosenDate = effectiveInlineDate || getLocalIsoDate();

    setIsReserving(true);
    try {
      const result = await submitCustomerReservation({
        user,
        branchId: selectedBranchId,
        branchName: currentBranch.name,
        fullName: formData.fullName,
        phone: formData.phone,
        partySize: formData.partySize,
        date: chosenDate,
        time: formData.time,
        diningType: diningPreferenceLabel,
        samgyupSet: isSamgyupDining ? selectedSetDetail.code : undefined,
        unliPackage: isUnliChickenDining ? selectedUnliDetail.code : undefined,
        tableId: selectedTable?.id,
        tableLabel: selectedTable?.label,
        menuSelection,
        notes: formData.notes,
      });

      if (!result.ok || !result.record) {
        setReserveError(result.error || "Unable to complete reservation.");
        setIsReserving(false);
        return;
      }

      updateSavedContact(formData.phone, selectedBranchId).catch(() => {});

      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
          colors: ["#FFC700", "#111111", "#10B981"],
        });
      } catch {
        // Ignore confetti failures
      }

      setReservationRefCode(result.record.referenceCode);
      setSubmittedTableLabel(result.record.tableLabel);
      setSubmittedMenuSelection(result.record.menuSelection);
      setIsReserveSubmitted(true);

      const msg = buildReservationMessengerText({
        referenceCode: result.record.referenceCode,
        branchName: result.record.branchName,
        fullName: result.record.fullName,
        phone: result.record.phone,
        email: result.record.email,
        authProvider: result.record.authProvider,
        partySize: result.record.partySize,
        date: result.record.date,
        time: result.record.time,
        diningLabel: result.record.diningType,
        tableLabel: result.record.tableLabel,
        menuSelection: result.record.menuSelection,
        notes: result.record.notes,
      });

      setTimeout(() => {
        window.open(`${currentBranch.messengerUrl}?text=${encodeURIComponent(msg)}`, "_blank");
      }, 1000);
    } catch {
      setReserveError(
        "Could not save your reservation right now. Please check your connection and try again."
      );
    } finally {
      setIsReserving(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-20 bg-pak-cream relative w-full max-w-full overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Section Header */}
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-200/70 px-3.5 py-1 rounded-full">
              <MapPin className="w-3.5 h-3.5 text-amber-900" aria-hidden="true" />
              Official Store Branches & Reviews
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-pak-black tracking-tight">
              Visit, Follow & Rate Us
            </h2>
            <p className="text-zinc-600 text-sm sm:text-base">
              Proudly serving Antique in two accessible locations: <strong>San Jose de Buenavista</strong> & <strong>Sibalom</strong>.
            </p>
          </div>
        </ScrollReveal>

        {/* Branch Selector Tabs */}
        <div className="flex justify-center mb-8 px-2">
          <div role="tablist" aria-label="Select Antique store branch" className="inline-flex w-full sm:w-auto bg-zinc-200/80 p-1.5 rounded-2xl gap-2 shadow-inner relative">
            {STORE_BRANCHES.map((branch) => {
              const isSelected = selectedBranchId === branch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedBranchId(branch.id);
                    setIsRatingSubmitted(false);
                  }}
                  className={`relative flex-1 sm:flex-initial py-3 px-3 sm:px-7 rounded-xl font-display font-black text-xs sm:text-sm transition-colors duration-150 cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap min-h-[44px] z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                    isSelected
                      ? "text-white"
                      : "text-zinc-700 hover:text-black hover:bg-zinc-300/60"
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeBranchTab"
                      className="absolute inset-0 bg-pak-black rounded-xl shadow-md z-[-1]"
                      transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 28 }}
                    />
                  )}
                  <MapPin
                    aria-hidden="true"
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? "text-pak-yellow" : "text-zinc-600"
                    }`}
                  />
                  <span>{branch.town}</span>
                  <span
                    className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-black shrink-0 ${
                      isSelected
                        ? "bg-pak-yellow text-pak-black"
                        : "bg-zinc-300 text-zinc-800"
                    }`}
                  >
                    {branch.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Grid: Store Details / Map (Left) + Rate / Reserve Tabs (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Branch Details & Google Map with Pin (6 cols) */}
          <ScrollReveal className="lg:col-span-6 space-y-6">
            {/* Branch Details Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-zinc-200 shadow-md space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-zinc-100 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full inline-block mb-1">
                    {currentBranch.badge}
                  </span>
                  <h3 className="font-display font-black text-xl sm:text-2xl text-pak-black leading-tight">
                    {currentBranch.name}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {currentBranch.tagline}
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block">
                    Coordinates Pin
                  </span>
                  <span className="font-mono text-xs font-bold text-zinc-800 bg-zinc-100 px-2 py-1 rounded-md inline-block sm:block">
                    {currentBranch.coordinates.str}
                  </span>
                </div>
              </div>

              {/* Info Rows */}
              <div className="space-y-3.5 text-sm text-zinc-700">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-display font-black text-pak-black block text-xs">
                      Exact Address:
                    </span>
                    <span className="text-zinc-800 text-xs sm:text-sm font-semibold">
                      {currentBranch.fullAddress}
                    </span>
                    <span className="block text-xs text-zinc-500 mt-0.5">
                      {currentBranch.landmark}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-display font-black text-pak-black block text-xs">
                      Store Hours:
                    </span>
                    <span className="text-zinc-800 text-xs sm:text-sm font-semibold">
                      {currentBranch.operatingDays} • {currentBranch.openingHours}
                    </span>
                    <span className="block text-xs text-amber-700 font-bold mt-0.5">
                      Dine-in & Samgyupsal: {currentBranch.samgyupHours}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-display font-black text-pak-black block text-xs">
                      Contact Hotline:
                    </span>
                    <a
                      href={`tel:${currentBranch.contactNumber}`}
                      className="text-amber-700 font-extrabold text-sm hover:underline"
                    >
                      {currentBranch.contactNumber}
                    </a>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Follow Facebook & Rate on Google Maps */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={currentBranch.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white font-extrabold text-xs py-3 px-4 rounded-xl shadow cursor-pointer transition-transform active:scale-[0.98] min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
                >
                  <ThumbsUp className="w-4 h-4 fill-white" aria-hidden="true" />
                  <span>Follow on Facebook</span>
                </a>

                <a
                  href={currentBranch.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-xs py-3 px-4 rounded-xl shadow cursor-pointer transition-transform active:scale-[0.98] min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
                >
                  <Star className="w-4 h-4 fill-pak-black text-pak-black" aria-hidden="true" />
                  <span>Rate on Google Maps</span>
                </a>
              </div>
            </div>

            {/* Embedded Google Map with Exact Pin Marker */}
            <div className="bg-white rounded-3xl overflow-hidden border border-zinc-200 shadow-md aspect-[16/10] relative">
              <iframe
                key={currentBranch.googleMapsEmbedUrl}
                title={`${currentBranch.name} Google Map Location`}
                src={currentBranch.googleMapsEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              />

              {/* Floating Pin Coordinates Pill */}
              <div className="absolute top-3 left-3 bg-black/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-700 text-[11px] font-bold text-white flex items-center gap-2 shadow max-w-[85%] truncate">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                <span className="truncate">
                  Pinned: {currentBranch.town} ({currentBranch.coordinates.str})
                </span>
              </div>

              {/* Open in Google Maps External Trigger */}
              <a
                href={currentBranch.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 right-3 bg-white/95 hover:bg-white text-zinc-900 text-xs font-black px-3 py-1.5 rounded-xl shadow-lg border border-zinc-200 flex items-center gap-1.5 cursor-pointer transition-transform hover:scale-105 max-w-[85%] truncate"
              >
                <span>Open in Google Maps App</span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-600" />
              </a>
            </div>
          </ScrollReveal>

          {/* Right Column: Interactive 1-10 Rating & Reservation Tabs (6 cols) */}
          <ScrollReveal delay={0.08} className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-zinc-200 shadow-lg space-y-6">
            {/* Top Mode Switcher: Rate 1-10 vs Reservation */}
            <div role="tablist" aria-label="Branch feedback or reservation mode" className="flex bg-zinc-100 p-1.5 rounded-2xl gap-1 relative">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "rate"}
                onClick={() => setActiveTab("rate")}
                className={`relative flex-1 py-2.5 px-3 rounded-xl font-display font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors min-h-[44px] z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                  activeTab === "rate"
                    ? "text-white"
                    : "text-zinc-700 hover:text-black hover:bg-zinc-200/60"
                }`}
              >
                {activeTab === "rate" && (
                  <motion.div
                    layoutId="activeLocationModeTab"
                    className="absolute inset-0 bg-pak-black rounded-xl shadow-sm z-[-1]"
                    transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 28 }}
                  />
                )}
                <Star className="w-4 h-4 fill-pak-yellow text-pak-yellow" aria-hidden="true" />
                <span>Rate Us (1 - 10)</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "reserve"}
                onClick={() => setActiveTab("reserve")}
                className={`relative flex-1 py-2.5 px-3 rounded-xl font-display font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors min-h-[44px] z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                  activeTab === "reserve"
                    ? "text-white"
                    : "text-zinc-700 hover:text-black hover:bg-zinc-200/60"
                }`}
              >
                {activeTab === "reserve" && (
                  <motion.div
                    layoutId="activeLocationModeTab"
                    className="absolute inset-0 bg-pak-black rounded-xl shadow-sm z-[-1]"
                    transition={shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 28 }}
                  />
                )}
                <Calendar className="w-4 h-4 text-pak-yellow" aria-hidden="true" />
                <span>Book a Table</span>
              </button>
            </div>

            {/* TAB 1: RATE THE RESTAURANT (1 - 10) */}
            {activeTab === "rate" && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full inline-block mb-1">
                    Customer Feedback & Reviews
                  </span>
                  <h3 className="font-display font-black text-xl sm:text-2xl text-pak-black leading-tight">
                    How was your Pak na Pak experience?
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">
                    Rate <strong>{currentBranch.name}</strong> on a scale of 1 to 10. We love hearing from our Antiqueño barkadas!
                  </p>
                </div>

                {isRatingSubmitted ? (
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 text-center space-y-4 animate-scale-up">
                    <div className="w-14 h-14 rounded-full bg-pak-yellow text-pak-black flex items-center justify-center mx-auto shadow font-display font-black text-2xl">
                      {score}
                    </div>

                    <div>
                      <h4 className="font-display font-black text-lg text-zinc-900">
                        Maraming Salamat, {reviewerName}!
                      </h4>
                      <p className="text-xs text-zinc-600 mt-1 max-w-sm mx-auto">
                        Your {score}/10 rating for <strong>{currentBranch.name}</strong> has been received!
                      </p>
                    </div>

                    {/* Follow Up CTAs */}
                    <div className="bg-white p-4 rounded-2xl border border-amber-200 space-y-3">
                      <p className="text-xs font-bold text-zinc-800 flex items-center justify-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" aria-hidden="true" />
                        <span>Help more people find us in Antique! Drop a 5-star rating on Google Maps &amp; follow us on Facebook:</span>
                      </p>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <a
                          href={currentBranch.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-1.5 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-black text-xs py-2.5 px-3 rounded-xl shadow cursor-pointer"
                        >
                          <Star className="w-4 h-4 fill-pak-black" />
                          <span>Post on Google Maps</span>
                        </a>

                        <a
                          href={currentBranch.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-1.5 bg-[#1877F2] hover:bg-[#166fe5] text-white font-black text-xs py-2.5 px-3 rounded-xl shadow cursor-pointer"
                        >
                          <ThumbsUp className="w-4 h-4 fill-white" />
                          <span>Follow FB Page</span>
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsRatingSubmitted(false);
                        setReviewComment("");
                      }}
                      className="text-xs font-bold text-zinc-600 underline cursor-pointer"
                    >
                      Rate another order or branch
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRateSubmit} className="space-y-5">
                    {/* 1 to 10 Interactive Rating Selector */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black uppercase tracking-wider text-zinc-800">
                          Select Your Score (1 to 10):
                        </label>
                        <span className="font-display font-black text-lg text-amber-700">
                          {score} / 10
                        </span>
                      </div>

                      {/* 10 Rating Buttons */}
                      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-1.5">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                          const isActive = score === num;
                          return (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setScore(num)}
                              className={`min-h-[44px] py-2.5 sm:py-3 rounded-xl font-display font-black text-sm flex items-center justify-center cursor-pointer transition-all ${
                                isActive
                                  ? "bg-pak-yellow text-pak-black ring-2 ring-black scale-105 shadow-md font-black"
                                  : "bg-zinc-100 hover:bg-zinc-200 text-zinc-700 active:scale-95"
                              }`}
                              aria-label={`Rate ${num} out of 10`}
                            >
                              {num}
                            </button>
                          );
                        })}
                      </div>

                      <div className="bg-amber-50 text-amber-900 border border-amber-200 px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                        {getScoreInfo(score).tone === "fire" && <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-600 shrink-0" aria-hidden="true" />}
                        {getScoreInfo(score).tone === "star" && <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-600 shrink-0" aria-hidden="true" />}
                        {getScoreInfo(score).tone === "thumb" && <ThumbsUp className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />}
                        {getScoreInfo(score).tone === "check" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />}
                        {getScoreInfo(score).tone === "alert" && <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />}
                        <span>{getScoreInfo(score).text}</span>
                      </div>
                    </div>

                    {/* Compliment Tags */}
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-wider text-zinc-800 block">
                        What did you enjoy the most?
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {COMPLIMENT_TAGS.map((tag) => {
                          const isTagSelected = selectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              aria-pressed={isTagSelected}
                              onClick={() => toggleTag(tag)}
                              className={`text-xs px-3 py-2 rounded-xl border transition-all cursor-pointer font-bold min-h-[40px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                                isTagSelected
                                  ? "bg-pak-yellow text-pak-black border-pak-yellow shadow-2xs font-extrabold"
                                  : "bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200"
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Reviewer Name */}
                    <div className="space-y-1">
                      <label htmlFor="reviewer-name" className="text-xs font-bold text-zinc-700 block">
                        Your Name / Barkada Nickname *
                      </label>
                      <input
                        id="reviewer-name"
                        type="text"
                        required
                        placeholder="e.g. Kuya Kevin (San Jose)"
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900 placeholder:text-zinc-500 min-h-[44px]"
                      />
                    </div>

                    {/* Feedback Comment */}
                    <div className="space-y-1">
                      <label htmlFor="reviewer-comment" className="text-xs font-bold text-zinc-700 block">
                        Comments or Message to the Chef / Crew (Optional)
                      </label>
                      <textarea
                        id="reviewer-comment"
                        rows={3}
                        placeholder="Tell us what you liked, your favorite chicken glaze flavor, or how we can improve..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900 placeholder:text-zinc-500"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 bg-pak-black hover:bg-zinc-800 text-pak-yellow font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <Star className="w-4 h-4 fill-pak-yellow" />
                      <span>Submit {score}/10 Rating</span>
                    </button>
                  </form>
                )}

                {/* Recent Ratings Stream */}
                <div className="pt-2 border-t border-zinc-100 space-y-3">
                  <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500 block">
                    Recent Customer Ratings:
                  </span>
                  <div className="space-y-2">
                    {reviewsList.slice(0, 3).map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-display font-black text-zinc-900">
                            {rev.name}
                          </span>
                          <span className="bg-pak-yellow text-pak-black font-black text-[11px] px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Star className="w-3 h-3 fill-pak-black text-pak-black" />
                            {rev.rating}/10
                          </span>
                        </div>
                        {rev.comment && (
                          <p className="text-xs text-zinc-600 leading-snug">
                            &ldquo;{rev.comment}&rdquo;
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {rev.tags.map((t, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] bg-white text-zinc-600 px-2 py-0.5 rounded border border-zinc-200 font-semibold"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TABLE RESERVATION FORM */}
            {activeTab === "reserve" && (
              <div className="space-y-5 animate-fadeIn">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full mb-1">
                    <Sparkles className="w-3 h-3" />
                    Advance Bookings
                  </span>
                  <h3 className="font-display font-black text-xl sm:text-2xl text-pak-black leading-tight">
                    Reserve a Table at {currentBranch.town}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">
                    Celebrating a birthday, barkada reunion, or family dinner? Send an advance inquiry and our crew will confirm your table!
                  </p>
                </div>

                {isReserveSubmitted ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3.5 animate-fadeIn">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                      <Check className="w-7 h-7 stroke-[3]" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full mb-1">
                        <Clock className="w-3 h-3 text-amber-700" aria-hidden="true" />
                        <span>Pending Restaurant Confirmation</span>
                      </span>
                      <h4 className="font-display font-black text-xl text-emerald-950">
                        Reservation Request Submitted
                      </h4>
                      <p className="text-xs text-emerald-800 max-w-sm mx-auto mt-0.5">
                        Your request for {currentBranch.name} is saved, and staff will confirm your table once availability is checked. Thank you, {formData.fullName}!
                      </p>
                      {reservationRefCode && (
                        <div className="inline-block bg-zinc-900 text-pak-yellow font-mono font-black text-xs px-3 py-1 rounded-lg mt-2">
                          Ref: {reservationRefCode}
                        </div>
                      )}
                      {submittedTableLabel && (
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-pak-black text-pak-yellow px-2.5 py-0.5 rounded-full">
                            <span>{submittedTableLabel} Requested</span>
                          </span>
                        </div>
                      )}
                      {submittedMenuSelection && (
                        <p className="text-[11px] text-emerald-900 font-semibold mt-1">
                          Menu selection: {submittedMenuSelection}
                        </p>
                      )}
                      {formData.diningType === "samgyupsal" && (
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-pak-yellow text-pak-black px-2.5 py-0.5 rounded-full">
                            <Flame className="w-3 h-3" aria-hidden="true" />
                            <span>Samgyupsal {formData.samgyupSet} Selected</span>
                          </span>
                        </div>
                      )}
                      {formData.diningType === "unlimited" && (
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-pak-yellow text-pak-black px-2.5 py-0.5 rounded-full">
                            <Sparkles className="w-3 h-3" aria-hidden="true" />
                            <span>{formData.unliPackage} Selected</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsReserveSubmitted(false);
                          setReserveError(null);
                        }}
                        className="text-xs font-bold text-emerald-800 underline cursor-pointer"
                      >
                        Send another reservation
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <CustomerReservationAuthGate branchLabel={currentBranch.town} />

                    {user && (
                      <MyReservationsCard
                        reservations={liveUserReservations.reservations}
                        loading={liveUserReservations.loading}
                      />
                    )}

                    <form onSubmit={handleReserveSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label
                            htmlFor="inline-res-fullname"
                            className="text-xs font-bold text-zinc-700 block"
                          >
                            Full Name *
                          </label>
                          <input
                            id="inline-res-fullname"
                            type="text"
                            autoComplete="name"
                            required
                            placeholder="e.g. Maria Santos dela Cruz"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            className="w-full min-h-[44px] text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
                          />
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor="inline-res-phone"
                            className="text-xs font-bold text-zinc-700 block"
                          >
                            Mobile Number *
                          </label>
                          <input
                            id="inline-res-phone"
                            type="tel"
                            autoComplete="tel"
                            required
                            placeholder="0917-xxx-xxxx"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full min-h-[44px] text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
                          />
                        </div>
                      </div>

                      {user && (
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700">
                          <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            Linked email: <strong className="text-pak-black">{user.email}</strong>
                          </span>
                        </div>
                      )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="inline-res-party-size"
                          className="text-xs font-bold text-zinc-700 block"
                        >
                          Number of Guests *
                        </label>
                        <input
                          id="inline-res-party-size"
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          required
                          value={formData.partySize}
                          onChange={(e) => setFormData({ ...formData, partySize: e.target.value })}
                          className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-medium"
                          aria-describedby="inline-res-party-size-help"
                        />
                        <p id="inline-res-party-size-help" className="text-[10px] text-zinc-500">
                          Exact guest count; staff assigns table(s).
                        </p>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="inline-res-date"
                          className="text-xs font-bold text-zinc-700 block"
                        >
                          Preferred Date *
                        </label>
                        <input
                          id="inline-res-date"
                          type="date"
                          required
                          min={todayDate || undefined}
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="inline-res-time"
                          className="text-xs font-bold text-zinc-700 block"
                        >
                          Time *
                        </label>
                        <select
                          id="inline-res-time"
                          required
                          value={formData.time}
                          onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                          className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
                        >
                          {RESERVATION_TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {selectedBranchId === "san-jose" ? (
                      <SanJoseFloorMap
                        tables={floorState.tables}
                        selectedTableId={formData.tableId}
                        onSelectTable={(tbl) => {
                          setFormData((prev) => ({ ...prev, tableId: tbl.id }));
                          setReserveError(null);
                        }}
                        loading={floorState.loading}
                        guestCount={numericInlineGuests}
                        isLargeParty={floorState.isLargeParty}
                        selectedDate={effectiveInlineDate}
                        selectedTimeLabel={formData.time}
                      />
                    ) : (
                      <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600">
                        <strong className="text-pak-black">Sibalom Branch:</strong> Standard seating reservation — staff will assign your table on confirmation.
                      </div>
                    )}

                    <TableDiningActionPanel
                      selectedTable={selectedBranchId === "san-jose" ? selectedTable : undefined}
                      diningMode={formData.diningType}
                      onChangeDiningMode={(mode) =>
                        setFormData((prev) => ({ ...prev, diningType: mode }))
                      }
                      samgyupSet={formData.samgyupSet}
                      onChangeSamgyupSet={(code) =>
                        setFormData((prev) => ({ ...prev, samgyupSet: code }))
                      }
                      unliPackage={formData.unliPackage}
                      onChangeUnliPackage={(code) =>
                        setFormData((prev) => ({ ...prev, unliPackage: code }))
                      }
                      selectedDishNames={formData.selectedDishNames}
                      onToggleDishName={(dishName) =>
                        setFormData((prev) => ({
                          ...prev,
                          selectedDishNames: prev.selectedDishNames.includes(dishName)
                            ? prev.selectedDishNames.filter((n) => n !== dishName)
                            : [...prev.selectedDishNames, dishName],
                        }))
                      }
                      alwaysShowDiningOptions
                    />

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-zinc-700 block">
                        Special Requests / Celebration Notes
                      </label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Birthday celebration, please prepare high chair, or request corner table..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
                      />
                    </div>

                    {reserveError && (
                      <div
                        role="alert"
                        aria-live="polite"
                        className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-start gap-2"
                      >
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{reserveError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isReserving || !user}
                      className="w-full flex items-center justify-center gap-2 bg-pak-black hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500 text-pak-yellow font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer disabled:cursor-not-allowed min-h-[44px]"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isReserving
                          ? "Saving Table Reservation..."
                          : user
                          ? `Request Table Reservation (${currentBranch.town})`
                          : "Sign in above to Request Reservation"}
                      </span>
                    </button>
                    <p className="text-[11px] text-zinc-500 text-center">
                      Sends a reservation request to {currentBranch.name}; confirmed once staff approves it.
                    </p>
                  </form>
                  </div>
                )}
              </div>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
