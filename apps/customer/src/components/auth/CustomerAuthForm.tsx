"use client";

import React, { useId, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useCustomerAuth, type AuthModalMode } from "@/context/CustomerAuthContext";

interface CustomerAuthFormProps {
  initialMode?: AuthModalMode;
  reason?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

export function GoogleLogoIcon({ className = "w-4 h-4" }: { className?: string }) {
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

export default function CustomerAuthForm({
  initialMode = "signin",
  reason,
  compact = false,
  onSuccess,
}: CustomerAuthFormProps) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, sendResetEmail } =
    useCustomerAuth();

  const uidPrefix = useId();
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleGoogleClick = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setGoogleBusy(true);
    const result = await signInWithGoogle();
    setGoogleBusy(false);
    if (result.ok) {
      if (!result.redirected) {
        onSuccess?.();
      }
    } else {
      setErrorMessage(result.message || "Google sign-in failed.");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    if (mode === "signup") {
      if (fullName.trim().length < 2) {
        setErrorMessage("Please enter your full name (at least 2 characters).");
        return;
      }
      setSubmitting(true);
      const result = await signUpWithEmail({ fullName, email, password, phone });
      setSubmitting(false);
      if (result.ok) {
        onSuccess?.();
      } else {
        setErrorMessage(result.message || "Could not create account.");
      }
      return;
    }

    setSubmitting(true);
    const result = await signInWithEmail(email, password);
    setSubmitting(false);
    if (result.ok) {
      onSuccess?.();
    } else {
      setErrorMessage(result.message || "Sign-in failed.");
    }
  };

  const handleForgotPassword = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    if (!email.trim()) {
      setErrorMessage("Enter your email above first, then click Forgot password.");
      return;
    }
    setSubmitting(true);
    const result = await sendResetEmail(email);
    setSubmitting(false);
    if (result.ok) {
      setInfoMessage(result.message || "Reset email sent.");
    } else {
      setErrorMessage(result.message || "Could not send password reset email.");
    }
  };

  return (
    <div className={compact ? "space-y-3.5" : "space-y-4"}>
      {reason && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed font-medium">{reason}</span>
        </div>
      )}

      {/* One-Tap Google OAuth Button */}
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={googleBusy || submitting}
        className="w-full min-h-[44px] flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 text-zinc-900 font-bold text-sm border border-zinc-300 shadow-2xs transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
      >
        {googleBusy ? (
          <Loader2 className="w-4 h-4 animate-spin text-zinc-700" aria-hidden="true" />
        ) : (
          <GoogleLogoIcon className="w-4 h-4 shrink-0" />
        )}
        <span>{googleBusy ? "Connecting to Google..." : "Continue with Google"}</span>
      </button>

      {/* Mode Switcher */}
      <div className="relative flex items-center py-0.5">
        <div className="grow border-t border-zinc-200" />
        <span className="shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
          Or use email &amp; password
        </span>
        <div className="grow border-t border-zinc-200" />
      </div>

      <div
        role="tablist"
        aria-label="Customer authentication mode"
        className="grid grid-cols-2 gap-1.5 bg-zinc-100 p-1 rounded-xl border border-zinc-200"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          onClick={() => {
            setMode("signin");
            setErrorMessage(null);
            setInfoMessage(null);
          }}
          className={`min-h-[40px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
            mode === "signin"
              ? "bg-pak-black text-pak-yellow shadow-xs"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => {
            setMode("signup");
            setErrorMessage(null);
            setInfoMessage(null);
          }}
          className={`min-h-[40px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black ${
            mode === "signup"
              ? "bg-pak-black text-pak-yellow shadow-xs"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Create Account
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {infoMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{infoMessage}</span>
        </div>
      )}

      <form onSubmit={handleEmailSubmit} className="space-y-3" noValidate>
        {mode === "signup" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor={`${uidPrefix}-name`}
                className="text-xs font-bold text-zinc-800 flex items-center gap-1"
              >
                <UserIcon className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                <span>Full Name *</span>
              </label>
              <input
                id={`${uidPrefix}-name`}
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="e.g. Maria Santos"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[44px] text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`${uidPrefix}-phone`}
                className="text-xs font-bold text-zinc-800 flex items-center gap-1"
              >
                <Phone className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                <span>Mobile Number</span>
              </label>
              <input
                id={`${uidPrefix}-phone`}
                name="tel"
                type="tel"
                autoComplete="tel"
                placeholder="0917-xxx-xxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
              />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <label
            htmlFor={`${uidPrefix}-email`}
            className="text-xs font-bold text-zinc-800 flex items-center gap-1"
          >
            <Mail className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
            <span>Email Address *</span>
          </label>
          <input
            id={`${uidPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[44px] text-xs px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`${uidPrefix}-password`}
              className="text-xs font-bold text-zinc-800 flex items-center gap-1"
            >
              <Lock className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
              <span>Password *</span>
            </label>
            {mode === "signin" && (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer py-1"
              >
                Forgot password?
              </button>
            )}
          </div>
          <div className="relative">
            <input
              id={`${uidPrefix}-password`}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
              minLength={6}
              placeholder={mode === "signup" ? "Minimum 6 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] text-xs pl-3.5 pr-12 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pak-yellow text-zinc-900"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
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
          className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-sm py-3 px-4 rounded-xl shadow-md transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-black"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>
            {submitting
              ? mode === "signup"
                ? "Creating your account..."
                : "Signing in..."
              : mode === "signup"
              ? "Create Account & Continue"
              : "Sign In"}
          </span>
        </button>
      </form>
    </div>
  );
}
