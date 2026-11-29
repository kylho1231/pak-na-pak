"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import type { AuthUserProfile, ReservationAuthProvider } from "@pak-na-pak/shared";
import { getFirebaseClient, isFirebaseConfigured } from "@/lib/firebase";

export type AuthModalMode = "signin" | "signup";

export interface AuthActionResult {
  ok: boolean;
  message?: string;
  redirected?: boolean;
}

interface CustomerAuthContextValue {
  user: AuthUserProfile | null;
  firebaseUser: User | null;
  authLoading: boolean;
  firebaseReady: boolean;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  authModalReason?: string;
  openAuthModal: (mode?: AuthModalMode, reason?: string) => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: AuthModalMode) => void;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (params: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<AuthActionResult>;
  sendResetEmail: (email: string) => Promise<AuthActionResult>;
  updateSavedContact: (phone: string, preferredBranch?: "san-jose" | "sibalom") => Promise<void>;
  signOutUser: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

function resolveAuthProvider(fbUser: User): ReservationAuthProvider {
  const usesGoogle = fbUser.providerData.some(
    (provider) => provider.providerId === "google.com"
  );
  return usesGoogle ? "google" : "password";
}

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in window was closed before completing.";
    case "auth/unauthorized-domain":
      return "This domain is not yet authorized in Firebase Auth. Please use Email/Password sign-in or authorize the domain in Firebase Console.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check your credentials and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in instead.";
    case "auth/weak-password":
      return "Please use a stronger password (at least 6 characters).";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts right now. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error while contacting authentication service. Please check your connection.";
    default:
      return "Unable to complete authentication right now. Please try again.";
  }
}

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>("signin");
  const [authModalReason, setAuthModalReason] = useState<string | undefined>(undefined);

  const firebaseReady = isFirebaseConfigured();

  const syncUserProfile = useCallback(
    async (
      fbUser: User,
      overrides?: { displayName?: string; phone?: string }
    ): Promise<AuthUserProfile> => {
      const email = (fbUser.email || "").trim().toLowerCase();
      const authProvider = resolveAuthProvider(fbUser);
      const nowIso = new Date().toISOString();
      const fallbackName =
        overrides?.displayName?.trim() ||
        fbUser.displayName?.trim() ||
        (email ? email.split("@")[0] : "Pak na Pak Diner");

      let phone = overrides?.phone?.trim() || undefined;
      let preferredBranch: "san-jose" | "sibalom" | undefined;
      let createdAt = nowIso;

      const services = getFirebaseClient();
      if (services && email) {
        try {
          const userRef = doc(services.db, "users", fbUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const existing = snap.data();
            if (typeof existing.createdAt === "string") {
              createdAt = existing.createdAt;
            }
            if (!phone && typeof existing.phone === "string") {
              phone = existing.phone;
            }
            if (
              existing.preferredBranch === "san-jose" ||
              existing.preferredBranch === "sibalom"
            ) {
              preferredBranch = existing.preferredBranch;
            }
          }

          await setDoc(
            userRef,
            {
              displayName: fallbackName.slice(0, 120),
              email,
              ...(phone ? { phone: phone.slice(0, 30) } : {}),
              ...(preferredBranch ? { preferredBranch } : {}),
              authProvider,
              createdAt,
              updatedAt: nowIso,
            },
            { merge: true }
          );
        } catch {
          // Non-blocking profile sync failure should not prevent sign-in
        }
      }

      return {
        uid: fbUser.uid,
        displayName: fallbackName,
        email,
        phone,
        preferredBranch,
        authProvider,
        emailVerified: fbUser.emailVerified,
        photoURL: fbUser.photoURL || undefined,
        createdAt,
        updatedAt: nowIso,
      };
    },
    []
  );

  useEffect(() => {
    const services = getFirebaseClient();
    if (!services) {
      setAuthLoading(false);
      return;
    }

    getRedirectResult(services.auth).catch(() => {
      // Redirect errors handled cleanly by auth state or popup fallback
    });

    const unsubscribe = onAuthStateChanged(services.auth, async (nextUser) => {
      setFirebaseUser(nextUser);
      if (!nextUser) {
        setUser(null);
        setAuthLoading(false);
        return;
      }
      const profile = await syncUserProfile(nextUser);
      setUser(profile);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [syncUserProfile]);

  const openAuthModal = useCallback((mode: AuthModalMode = "signin", reason?: string) => {
    setAuthModalMode(mode);
    setAuthModalReason(reason);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthModalReason(undefined);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    const services = getFirebaseClient();
    if (!services) {
      return {
        ok: false,
        message: "Authentication is temporarily unavailable. Check Firebase configuration.",
      };
    }

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    try {
      const cred = await signInWithPopup(services.auth, provider);
      const profile = await syncUserProfile(cred.user);
      setUser(profile);
      return { ok: true };
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code)
          : "";
      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment"
      ) {
        try {
          await signInWithRedirect(services.auth, provider);
          return { ok: true, redirected: true };
        } catch (redirectError) {
          return { ok: false, message: mapFirebaseAuthError(redirectError) };
        }
      }
      return { ok: false, message: mapFirebaseAuthError(error) };
    }
  }, [syncUserProfile]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const services = getFirebaseClient();
      if (!services) {
        return {
          ok: false,
          message: "Authentication is temporarily unavailable. Check Firebase configuration.",
        };
      }
      try {
        const cred = await signInWithEmailAndPassword(services.auth, email.trim(), password);
        const profile = await syncUserProfile(cred.user);
        setUser(profile);
        return { ok: true };
      } catch (error) {
        return { ok: false, message: mapFirebaseAuthError(error) };
      }
    },
    [syncUserProfile]
  );

  const signUpWithEmail = useCallback(
    async ({
      fullName,
      email,
      password,
      phone,
    }: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
    }): Promise<AuthActionResult> => {
      const services = getFirebaseClient();
      if (!services) {
        return {
          ok: false,
          message: "Authentication is temporarily unavailable. Check Firebase configuration.",
        };
      }
      try {
        const trimmedName = fullName.trim();
        const cred = await createUserWithEmailAndPassword(
          services.auth,
          email.trim(),
          password
        );
        if (trimmedName) {
          await updateProfile(cred.user, { displayName: trimmedName }).catch(() => {});
        }
        sendEmailVerification(cred.user).catch(() => {});
        const profile = await syncUserProfile(cred.user, {
          displayName: trimmedName,
          phone,
        });
        setUser(profile);
        return { ok: true };
      } catch (error) {
        return { ok: false, message: mapFirebaseAuthError(error) };
      }
    },
    [syncUserProfile]
  );

  const sendResetEmail = useCallback(async (email: string): Promise<AuthActionResult> => {
    const services = getFirebaseClient();
    if (!services) {
      return {
        ok: false,
        message: "Authentication is temporarily unavailable. Check Firebase configuration.",
      };
    }
    try {
      await sendPasswordResetEmail(services.auth, email.trim());
      return {
        ok: true,
        message: "Password reset link sent. Please check your email inbox.",
      };
    } catch (error) {
      return { ok: false, message: mapFirebaseAuthError(error) };
    }
  }, []);

  const updateSavedContact = useCallback(
    async (phone: string, preferredBranch?: "san-jose" | "sibalom") => {
      if (!firebaseUser) return;
      const profile = await syncUserProfile(firebaseUser, { phone });
      const services = getFirebaseClient();
      if (services && preferredBranch) {
        try {
          await setDoc(
            doc(services.db, "users", firebaseUser.uid),
            {
              preferredBranch,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } catch {
          // Ignore non-critical contact preference write errors
        }
      }
      setUser((prev) =>
        prev
          ? {
              ...prev,
              phone: phone.trim() || prev.phone,
              preferredBranch: preferredBranch || prev.preferredBranch,
            }
          : profile
      );
    },
    [firebaseUser, syncUserProfile]
  );

  const signOutUser = useCallback(async () => {
    const services = getFirebaseClient();
    if (!services) return;
    await signOut(services.auth);
    setUser(null);
    setFirebaseUser(null);
  }, []);

  const value = useMemo<CustomerAuthContextValue>(
    () => ({
      user,
      firebaseUser,
      authLoading,
      firebaseReady,
      isAuthModalOpen,
      authModalMode,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      setAuthModalMode,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendResetEmail,
      updateSavedContact,
      signOutUser,
    }),
    [
      user,
      firebaseUser,
      authLoading,
      firebaseReady,
      isAuthModalOpen,
      authModalMode,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendResetEmail,
      updateSavedContact,
      signOutUser,
    ]
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth(): CustomerAuthContextValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error("useCustomerAuth must be used within a CustomerAuthProvider");
  }
  return ctx;
}
