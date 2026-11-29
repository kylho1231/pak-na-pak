"use client";

import React, { useId, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";

interface AdminSignInPanelProps {
  compact?: boolean;
}

function GoogleLogoSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function AdminSignInPanel({ compact = false }: AdminSignInPanelProps) {
  const {
    authStatus,
    adminUser,
    authError,
    signInWithGoogleAdmin,
    signInWithEmailAdmin,
    sendResetEmailAdmin,
    logoutAdmin,
  } = useAdmin();

  const uidPrefix = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (authStatus === "loading") {
    return (
      <div className="py-10 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-pak-yellow animate-spin mx-auto" aria-hidden="true" />
        <p className="text-xs font-bold text-zinc-400">Verifying authorized owner session...</p>
      </div>
    );
  }

  if (authStatus === "unauthorized" && adminUser) {
    return (
      <div className="space-y-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display font-black text-lg text-white">
            Owner / Staff Authorization Required
          </h2>
          <p className="text-xs text-zinc-300 leading-relaxed">
            Signed in as <strong className="text-pak-yellow">{adminUser.email}</strong>.
            {!adminUser.emailVerified
              ? " Your email address is not verified yet — admin access requires a verified allowlisted email."
              : " This account is not on the Pak na Pak authorized owner or staff list."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => logoutAdmin()}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-sm py-3 px-4 rounded-xl transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out &amp; Use Authorized Account</span>
        </button>
      </div>
    );
  }

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setInfoMsg(null);
    setGoogleBusy(true);
    const result = await signInWithGoogleAdmin();
    setGoogleBusy(false);
    if (!result.ok) {
      setLocalError(result.message || "Google sign-in failed.");
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setLocalError("Please enter both your authorized email and password.");
      return;
    }

    setSubmitting(true);
    const result = await signInWithEmailAdmin(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setLocalError(result.message || "Authentication failed.");
    }
  };

  const handleReset = async () => {
    setLocalError(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setLocalError("Enter your owner email address above first.");
      return;
    }
    setSubmitting(true);
    const result = await sendResetEmailAdmin(email);
    setSubmitting(false);
    if (result.ok) {
      setInfoMsg(result.message || "Password reset email sent.");
    } else {
      setLocalError(result.message || "Could not send reset email.");
    }
  };

  const visibleError = localError || authError;

  return (
    <div className={compact ? "space-y-3.5" : "space-y-5"}>
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={googleBusy || submitting}
        className="w-full min-h-[44px] flex items-center justify-center gap-2.5 bg-white hover:bg-zinc-100 text-zinc-900 font-extrabold text-sm py-3 px-4 rounded-xl shadow transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
      >
        {googleBusy ? (
          <Loader2 className="w-4 h-4 animate-spin text-zinc-700" aria-hidden="true" />
        ) : (
          <GoogleLogoSvg className="w-4 h-4 shrink-0" />
        )}
        <span>{googleBusy ? "Connecting Google..." : "Continue with Google"}</span>
      </button>

      <div className="relative flex items-center">
        <div className="grow border-t border-zinc-800" />
        <span className="shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
          Or sign in with email
        </span>
        <div className="grow border-t border-zinc-800" />
      </div>

      {visibleError && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2 p-3 rounded-xl bg-red-950/50 border border-red-900/70 text-xs font-bold text-red-300"
        >
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{visibleError}</span>
        </div>
      )}

      {infoMsg && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 p-3 rounded-xl bg-emerald-950/50 border border-emerald-900/70 text-xs font-bold text-emerald-300"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{infoMsg}</span>
        </div>
      )}

      <form onSubmit={handleEmailSignIn} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor={`${uidPrefix}-admin-email`}
            className="text-xs font-black uppercase tracking-wider text-zinc-300 block"
          >
            Owner / Staff Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              id={`${uidPrefix}-admin-email`}
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="owner@paknapak.ph"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] pl-10 pr-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-700 text-sm text-white placeholder:text-zinc-500 focus:outline-hidden focus:border-pak-yellow focus:ring-2 focus:ring-pak-yellow/30 transition-all"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`${uidPrefix}-admin-password`}
              className="text-xs font-black uppercase tracking-wider text-zinc-300 block"
            >
              Password
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="text-[11px] font-bold text-pak-yellow hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              id={`${uidPrefix}-admin-password`}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Enter owner password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] pl-10 pr-12 py-3 rounded-2xl bg-zinc-950 border border-zinc-700 text-sm text-white placeholder:text-zinc-500 focus:outline-hidden focus:border-pak-yellow focus:ring-2 focus:ring-pak-yellow/30 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-1 px-2.5 flex items-center text-zinc-400 hover:text-zinc-200 cursor-pointer min-w-[40px] justify-center"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || googleBusy}
          className="w-full flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-lg transition-transform active:scale-[0.98] cursor-pointer min-h-[44px] disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? "Signing in..." : "Sign In to Store Portal"}</span>
        </button>
      </form>
    </div>
  );
}
