"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Flame,
  Utensils,
  PartyPopper,
  Mail,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import CustomerReservationAuthGate from "@/components/auth/CustomerReservationAuthGate";
import { submitCustomerReservation } from "@/lib/reservationsService";
import { STORE_BRANCHES } from "@/data/storeData";
import {
  buildReservationMessengerText,
  formatSamgyupDiningLabel,
  formatUnliPakDiningLabel,
  type SamgyupSetCode,
  type UnliPakCode,
} from "@pak-na-pak/shared";
import SamgyupSetSelector, {
  UnliPakSelector,
} from "@/components/reservation/SamgyupSetSelector";
import { BranchInfo, TableReservationRecord } from "@/types";
import { useModalAccessibility } from "@/lib/useModalAccessibility";

const TIME_SLOTS = [
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM (Lunch Rush)",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM (Early Dinner)",
  "05:30 PM",
  "06:00 PM (Dinner Rush)",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
  "08:00 PM",
  "08:30 PM (Last Seating)",
];

export default function TableReservationModal() {
  const { isReservationModalOpen, closeReservationModal, reservationPrefill } = useCart();
  const { user, updateSavedContact } = useCustomerAuth();

  const [selectedBranchId, setSelectedBranchId] = useState<"san-jose" | "sibalom">("san-jose");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("06:00 PM (Dinner Rush)");
  const [partySize, setPartySize] = useState("4 Persons");
  const [diningType, setDiningType] = useState("Unlimited Samgyupsal Grill");
  const [samgyupSet, setSamgyupSet] = useState<SamgyupSetCode>("Set B");
  const [unliPackage, setUnliPackage] = useState<UnliPakCode>("Unli Pak B");
  const [notes, setNotes] = useState("");

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<TableReservationRecord | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useModalAccessibility({
    isOpen: isReservationModalOpen,
    onClose: closeReservationModal,
    dialogRef,
    initialFocusRef: closeBtnRef,
  });

  // Sync prefilled values from callers (e.g. Samgyup showcase or menu cards)
  useEffect(() => {
    if (reservationPrefill?.branch) {
      setSelectedBranchId(reservationPrefill.branch);
    }
    if (reservationPrefill?.diningType) {
      setDiningType(reservationPrefill.diningType);
    }
    if (reservationPrefill?.samgyupSet) {
      setSamgyupSet(reservationPrefill.samgyupSet);
    }
    if (reservationPrefill?.unliPackage) {
      setUnliPackage(reservationPrefill.unliPackage);
    }
    // Set default date to today
    const today = new Date().toISOString().split("T")[0];
    setDate((prev) => prev || today);
  }, [reservationPrefill, isReservationModalOpen]);

  // Auto-fill verified diner details from signed-in Google / Email account
  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || user.displayName || "");
    setPhone((prev) => prev || user.phone || "");
    setSubmitError(null);
  }, [user]);

  if (!isReservationModalOpen) return null;

  const currentBranch: BranchInfo =
    STORE_BRANCHES.find((b) => b.id === selectedBranchId) || STORE_BRANCHES[0];

  const handleSubmitReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!user) {
      setSubmitError(
        "Please sign in with Google or your email account first so we can verify your table reservation."
      );
      return;
    }

    const isSamgyupDining = diningType === "Unlimited Samgyupsal Grill";
    const isUnliChickenDining = diningType === "Unlimited Chicken & Rice";
    const resolvedDiningLabel = isSamgyupDining
      ? formatSamgyupDiningLabel(samgyupSet)
      : isUnliChickenDining
      ? formatUnliPakDiningLabel(unliPackage)
      : diningType;

    setIsSubmitting(true);

    try {
      const result = await submitCustomerReservation({
        user,
        branchId: selectedBranchId,
        branchName: currentBranch.name,
        fullName,
        phone,
        partySize,
        date,
        time,
        diningType: resolvedDiningLabel,
        samgyupSet: isSamgyupDining ? samgyupSet : undefined,
        unliPackage: isUnliChickenDining ? unliPackage : undefined,
        notes,
      });

      if (!result.ok || !result.record) {
        setSubmitError(result.error || "Unable to complete reservation. Please try again.");
        setIsSubmitting(false);
        return;
      }

      updateSavedContact(phone, selectedBranchId).catch(() => {});

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#FFC700", "#10B981", "#111111"],
        });
      } catch {
        // Ignore confetti failures
      }

      setSubmittedRecord(result.record);
      const messengerText = buildMessengerText(result.record);
      navigator.clipboard?.writeText(messengerText).catch(() => {});
    } catch {
      setSubmitError(
        "Could not save your reservation right now. Please check your internet connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildMessengerText = (rec: TableReservationRecord) =>
    buildReservationMessengerText({
      referenceCode: rec.referenceCode,
      branchName: rec.branchName,
      fullName: rec.fullName,
      phone: rec.phone,
      email: rec.email,
      authProvider: rec.authProvider,
      partySize: rec.partySize,
      date: rec.date,
      time: rec.time,
      diningLabel: rec.diningType,
      notes: rec.notes,
    });

  const handleOpenMessenger = () => {
    if (!submittedRecord) return;
    const msg = buildMessengerText(submittedRecord);
    navigator.clipboard?.writeText(msg).catch(() => {});
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
    const encoded = encodeURIComponent(msg);
    window.open(`${currentBranch.messengerUrl}?text=${encoded}`, "_blank");
  };

  const handleCopyTextOnly = () => {
    if (!submittedRecord) return;
    const msg = buildMessengerText(submittedRecord);
    navigator.clipboard?.writeText(msg).catch(() => {});
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeReservationModal();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fadeIn overscroll-contain"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-2xl bg-pak-cream rounded-3xl shadow-2xl flex flex-col border border-zinc-300 overflow-hidden max-h-[92dvh] sm:max-h-[90dvh] overscroll-contain focus:outline-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-modal-title"
      >
        {/* Modal Header */}
        <div className="bg-pak-black text-white p-4 sm:p-5 flex items-center justify-between border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-pak-yellow flex items-center justify-center text-pak-black shadow-md">
              <Calendar className="w-6 h-6 stroke-[2.2]" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="reservation-modal-title"
                className="font-display font-black text-lg sm:text-xl text-white tracking-tight"
              >
                Table Reservation
              </h2>
              <p className="text-xs text-pak-yellow font-semibold">
                Instant account verification • No Government ID upload needed
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeReservationModal}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
            aria-label="Close reservation modal"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {submittedRecord ? (
            /* ========================================================= */
            /* RESERVATION CONFIRMED VIEW                                */
            /* ========================================================= */
            <div className="bg-white rounded-3xl p-6 border-2 border-emerald-400 shadow-md space-y-4 animate-fadeIn text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <Check className="w-9 h-9 stroke-[3]" />
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>
                    {submittedRecord.authProvider === "google"
                      ? "Google Account Verified"
                      : "Email Account Verified"}
                  </span>
                </span>
                <h3 className="font-display font-black text-2xl text-pak-black">
                  Table Reservation Submitted!
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1 max-w-md mx-auto">
                  Thank you, <strong>{submittedRecord.fullName}</strong>. Your reservation reference code is:
                </p>
                <div className="inline-block bg-zinc-900 text-pak-yellow font-mono font-black text-lg px-4 py-1.5 rounded-xl mt-2 tracking-wider">
                  {submittedRecord.referenceCode}
                </div>
              </div>

              {/* Summary Card */}
              <div className="bg-zinc-50 rounded-2xl p-4 text-left border border-zinc-200 text-xs space-y-2">
                <div className="grid grid-cols-2 gap-2 pb-2 border-b border-zinc-200">
                  <div>
                    <span className="text-zinc-500 block">Branch:</span>
                    <strong className="text-pak-black">{submittedRecord.branchName}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Party Size:</span>
                    <strong className="text-pak-black">{submittedRecord.partySize}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pb-2 border-b border-zinc-200">
                  <div>
                    <span className="text-zinc-500 block">Date & Time:</span>
                    <strong className="text-pak-black">
                      {submittedRecord.date} at {submittedRecord.time}
                    </strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Dining Type:</span>
                    <strong className="text-pak-black">{submittedRecord.diningType}</strong>
                    {submittedRecord.samgyupSet && (
                      <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-extrabold bg-pak-yellow text-pak-black px-2 py-0.5 rounded-full">
                        <Flame className="w-3 h-3" aria-hidden="true" />
                        <span>{submittedRecord.samgyupSet} Selected</span>
                      </span>
                    )}
                    {submittedRecord.unliPackage && (
                      <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-extrabold bg-pak-yellow text-pak-black px-2 py-0.5 rounded-full">
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        <span>{submittedRecord.unliPackage} Selected</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="min-w-0">
                    <span className="text-zinc-500 block">Verified Diner Account:</span>
                    <span className="text-emerald-700 font-bold flex items-center gap-1.5 truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {submittedRecord.email} (
                        {submittedRecord.authProvider === "google"
                          ? "Google Sign-In"
                          : "Email Account"}
                        )
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleOpenMessenger}
                  className="w-full flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-lg transition-transform active:scale-[0.98] cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
                >
                  <MessageCircle className="w-5 h-5 fill-pak-black" />
                  <span>Send Confirmation to {submittedRecord.branchName} on Messenger</span>
                  <ExternalLink className="w-4 h-4 ml-1" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyTextOnly}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold py-2.5 px-3 rounded-xl cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied to Clipboard!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Reservation Text</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRecord(null);
                      closeReservationModal();
                    }}
                    className="flex-1 inline-flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold py-2.5 px-3 rounded-xl cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ========================================================= */
            /* RESERVATION FORM                                          */
            /* ========================================================= */
            <div className="space-y-5">
              {/* Diner Account Sign-In / Verification Gate */}
              <div className="space-y-1.5">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-900 block">
                  1. Verified Diner Account:
                </span>
                <CustomerReservationAuthGate branchLabel={currentBranch.town} />
              </div>

              <form onSubmit={handleSubmitReservation} className="space-y-5">
              {/* Branch Selection Pills */}
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-zinc-900 block">
                  2. Select Branch:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {STORE_BRANCHES.map((branch) => {
                    const isSelected = selectedBranchId === branch.id;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => setSelectedBranchId(branch.id as "san-jose" | "sibalom")}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? "bg-pak-black text-white border-pak-black shadow-md"
                            : "bg-white text-zinc-800 border-zinc-200 hover:bg-zinc-50"
                        }`}
                      >
                        <div>
                          <strong className="text-xs sm:text-sm block font-black">
                            {branch.town}
                          </strong>
                          <span
                            className={`text-[10px] block ${
                              isSelected ? "text-zinc-300" : "text-zinc-500"
                            }`}
                          >
                            {branch.badge} • Open 10AM-9PM
                          </span>
                        </div>
                        <MapPin
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? "text-pak-yellow" : "text-zinc-400"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customer Personal Details */}
              <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-xs space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-900 block">
                  3. Person Reserving the Table:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="modal-res-fullname"
                      className="text-[11px] font-bold text-zinc-700 block"
                    >
                      Full Name *
                    </label>
                    <input
                      id="modal-res-fullname"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="e.g. Maria Santos dela Cruz"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full min-h-[44px] text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="modal-res-phone"
                      className="text-[11px] font-bold text-zinc-700 block"
                    >
                      Mobile Contact Number *
                    </label>
                    <input
                      id="modal-res-phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      placeholder="0917-xxx-xxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full min-h-[44px] text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-medium"
                    />
                  </div>
                </div>

                {user && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700">
                    <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Booking receipt linked to <strong className="text-pak-black">{user.email}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Date, Time & Seating Details */}
              <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-xs space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-900 block">
                  4. Reservation Date &amp; Time:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-700 block">
                      Preferred Date *
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split("T")[0]}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full text-xs px-3 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-700 block">
                      Preferred Time *
                    </label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-medium"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-700 block">
                      Party Size *
                    </label>
                    <select
                      value={partySize}
                      onChange={(e) => setPartySize(e.target.value)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pak-yellow text-zinc-900 font-medium"
                    >
                      <option value="1-2 Persons">1-2 Persons (Solo / Couple)</option>
                      <option value="3-4 Persons">3-4 Persons (Small Group)</option>
                      <option value="5-6 Persons">5-6 Persons (Barkada / Family)</option>
                      <option value="7-8 Persons">7-8 Persons</option>
                      <option value="9-10 Persons">9-10 Persons</option>
                      <option value="12-15 Persons">12-15 Persons (Big Group)</option>
                      <option value="16-20+ Persons">16-20+ Persons (Celebration / Feast)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-700 block">
                    Dining Preference:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                      { id: "Unlimited Samgyupsal Grill", label: "Samgyupsal", icon: Flame },
                      { id: "Unlimited Chicken & Rice", label: "Unli Chicken", icon: Sparkles },
                      { id: "₱99 Meals & Chao Fan", label: "Sulit Meals", icon: Utensils },
                      { id: "Birthday / Barkada Feast", label: "Celebration", icon: PartyPopper },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDiningType(opt.id)}
                          aria-pressed={diningType === opt.id}
                          className={`py-2 px-2 rounded-xl text-xs font-bold text-center border cursor-pointer transition-colors flex items-center justify-center gap-1.5 min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
                            diningType === opt.id
                              ? "bg-pak-yellow text-pak-black border-pak-yellow font-extrabold shadow-2xs"
                              : "bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {diningType === "Unlimited Samgyupsal Grill" && (
                  <SamgyupSetSelector value={samgyupSet} onChange={setSamgyupSet} />
                )}

                {diningType === "Unlimited Chicken & Rice" && (
                  <UnliPakSelector value={unliPackage} onChange={setUnliPackage} />
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-700 block">
                    Table Notes / Special Occasion (Optional):
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Birthday celebration, corner booth request, high chair needed..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pak-yellow text-zinc-900"
                  />
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !user}
                  className="w-full flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover disabled:bg-zinc-200 disabled:text-zinc-500 text-pak-black font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-lg transition-transform active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
                >
                  <Calendar className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? "Saving Reservation..."
                      : user
                      ? `Confirm Table Reservation (${currentBranch.town})`
                      : "Sign in above to Confirm Reservation"}
                  </span>
                </button>
                <p className="text-[11px] text-zinc-500 text-center mt-1.5">
                  Submitting saves your reservation directly to {currentBranch.name} and generates your reference code.
                </p>
              </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
