"use client";

import React, { useEffect } from "react";
import { ShieldCheck, X } from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import CustomerAuthForm from "./CustomerAuthForm";

export default function AuthModal() {
  const {
    isAuthModalOpen,
    authModalMode,
    authModalReason,
    closeAuthModal,
  } = useCustomerAuth();

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="presentation"
      onClick={closeAuthModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-auth-modal-title"
        className="w-full max-w-md bg-white text-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-pak-black text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-pak-yellow text-pak-black flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="customer-auth-modal-title"
                className="font-display font-black text-lg text-white truncate"
              >
                Pak na Pak Diner Account
              </h2>
              <p className="text-xs text-zinc-300 truncate">
                Sign in with Google or Email to book tables effortlessly
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign-in dialog"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <CustomerAuthForm
            key={authModalMode}
            initialMode={authModalMode}
            reason={
              authModalReason ||
              "No Government ID photo upload needed — signing in verifies your reservation automatically."
            }
            onSuccess={closeAuthModal}
          />
        </div>
      </div>
    </div>
  );
}
