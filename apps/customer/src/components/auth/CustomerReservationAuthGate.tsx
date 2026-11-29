"use client";

import React from "react";
import { CheckCircle2, LogOut, ShieldCheck } from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import CustomerAuthForm, { GoogleLogoIcon } from "./CustomerAuthForm";

interface CustomerReservationAuthGateProps {
  branchLabel?: string;
}

export default function CustomerReservationAuthGate({
  branchLabel,
}: CustomerReservationAuthGateProps) {
  const { user, authLoading, signOutUser } = useCustomerAuth();

  if (authLoading) {
    return (
      <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 text-xs text-zinc-600 font-semibold animate-pulse">
        Checking your signed-in diner session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-4 sm:p-5 rounded-2xl border-2 border-amber-300 bg-amber-50/70 space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-pak-black text-pak-yellow flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h4 className="font-display font-black text-sm text-pak-black">
              Sign In to Reserve {branchLabel ? `at ${branchLabel}` : "Your Table"}
            </h4>
            <p className="text-xs text-zinc-700 leading-relaxed mt-0.5">
              We replaced Government ID photo uploads with instant account verification. Continue with Google or sign up with email in seconds.
            </p>
          </div>
        </div>

        <CustomerAuthForm compact />
      </div>
    );
  }

  const isGoogle = user.authProvider === "google";

  return (
    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-white border border-emerald-200 flex items-center justify-center shrink-0 shadow-2xs">
          {isGoogle ? (
            <GoogleLogoIcon className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-extrabold text-emerald-950 truncate">
              {user.displayName}
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-200/70 text-emerald-900">
              {isGoogle ? "Google Verified" : "Email Account"}
            </span>
          </div>
          <p className="text-[11px] text-emerald-800 truncate">{user.email}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => signOutUser()}
        className="min-h-[38px] inline-flex items-center gap-1 text-[11px] font-bold text-zinc-700 hover:text-pak-black bg-white hover:bg-zinc-100 border border-emerald-200 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
        title="Sign out or switch diner account"
      >
        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Switch</span>
      </button>
    </div>
  );
}
