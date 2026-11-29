"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import {
  INITIAL_MENU_ITEMS,
  PROMO_BANNERS,
  parseAllowedAdminEmails,
} from "@pak-na-pak/shared";
import type { MenuItem, PromoBanner, ReservationAuthProvider } from "@pak-na-pak/shared";
import { getFirebaseAdminClient, isFirebaseConfigured } from "@/lib/firebase";

export type AdminAuthStatus = "loading" | "signed_out" | "unauthorized" | "authorized";

export interface AdminSignedInUser {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  authProvider: ReservationAuthProvider;
}

export interface AdminAuthActionResult {
  ok: boolean;
  message?: string;
  redirected?: boolean;
}

interface AdminContextType {
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isAdminLoggedIn: boolean;
  authStatus: AdminAuthStatus;
  adminUser: AdminSignedInUser | null;
  authError: string | null;
  firebaseReady: boolean;
  signInWithGoogleAdmin: () => Promise<AdminAuthActionResult>;
  signInWithEmailAdmin: (email: string, password: string) => Promise<AdminAuthActionResult>;
  sendResetEmailAdmin: (email: string) => Promise<AdminAuthActionResult>;
  logoutAdmin: () => Promise<void>;
  menuItems: MenuItem[];
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  toggleInStock: (id: string) => Promise<void>;
  toggleBestSeller: (id: string) => void;
  promos: PromoBanner[];
  updatePromo: (id: string, updates: Partial<PromoBanner>) => void;
  resetAllDefaults: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const MENU_STORAGE_KEY = "pak_na_pak_menu_custom_v1";
const PROMOS_STORAGE_KEY = "pak_na_pak_promos_custom_v1";

function mapAdminAuthError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in window was closed before completing.";
    case "auth/unauthorized-domain":
      return "This admin domain is not yet authorized in Firebase Auth. Please add pak-na-pak-admin.vercel.app in Firebase Console > Authentication > Settings > Authorized domains.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect admin email or password.";
    case "auth/too-many-requests":
      return "Too many login attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error while contacting Firebase Authentication.";
    default:
      return "Unable to authenticate right now. Please try again.";
  }
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus>("loading");
  const [adminUser, setAdminUser] = useState<AdminSignedInUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [menuOverrides, setMenuOverrides] = useState<Record<string, boolean>>({});
  const [customMenuMeta, setCustomMenuMeta] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [promos, setPromos] = useState<PromoBanner[]>(PROMO_BANNERS);

  const firebaseReady = isFirebaseConfigured();

  const checkAllowlistAuthorization = useCallback(async (fbUser: User): Promise<boolean> => {
    const email = (fbUser.email || "").trim().toLowerCase();
    if (!email || !fbUser.emailVerified) {
      return false;
    }

    const allowedEnvEmails = parseAllowedAdminEmails(
      process.env.NEXT_PUBLIC_ADMIN_ALLOWED_EMAILS
    );
    if (allowedEnvEmails.has(email)) {
      return true;
    }

    const services = getFirebaseAdminClient();
    if (!services) return false;
    try {
      const adminDoc = await getDoc(doc(services.db, "admins", email));
      return adminDoc.exists();
    } catch {
      return false;
    }
  }, []);

  // Load persisted non-auth metadata and query triggers
  useEffect(() => {
    try {
      const storedMenu = localStorage.getItem(MENU_STORAGE_KEY);
      if (storedMenu) {
        const parsed = JSON.parse(storedMenu) as MenuItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const freshById = new Map(INITIAL_MENU_ITEMS.map((item) => [item.id, item]));
          const merged = parsed.map((item) => {
            const fresh = freshById.get(item.id);
            return fresh ? { ...item, image: fresh.image } : item;
          });
          const seenIds = new Set(merged.map((item) => item.id));
          const additions = INITIAL_MENU_ITEMS.filter((item) => !seenIds.has(item.id));
          setCustomMenuMeta([...merged, ...additions]);
        }
      }
      const storedPromos = localStorage.getItem(PROMOS_STORAGE_KEY);
      if (storedPromos) {
        setPromos(JSON.parse(storedPromos));
      }
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "true") {
        setIsAdminOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Listen to Firebase Auth state & verify owner/staff allowlist
  useEffect(() => {
    const services = getFirebaseAdminClient();
    if (!services) {
      setAuthStatus("signed_out");
      setAuthError("Firebase configuration is missing for Admin Portal.");
      return;
    }

    getRedirectResult(services.auth).catch(() => {
      // Redirect handled gracefully by auth listener
    });

    const unsubscribe = onAuthStateChanged(services.auth, async (fbUser) => {
      setAuthError(null);
      if (!fbUser) {
        setAdminUser(null);
        setAuthStatus("signed_out");
        return;
      }

      const email = (fbUser.email || "").trim().toLowerCase();
      const usesGoogle = fbUser.providerData.some((p) => p.providerId === "google.com");
      const userSummary: AdminSignedInUser = {
        uid: fbUser.uid,
        email,
        displayName: fbUser.displayName || email || "Staff Member",
        emailVerified: fbUser.emailVerified,
        authProvider: usesGoogle ? "google" : "password",
      };
      setAdminUser(userSummary);

      const allowed = await checkAllowlistAuthorization(fbUser);
      setAuthStatus(allowed ? "authorized" : "unauthorized");
    });

    return () => unsubscribe();
  }, [checkAllowlistAuthorization]);

  // Subscribe to live Firestore menuOverrides so Admin sees real-time stock state
  useEffect(() => {
    const services = getFirebaseAdminClient();
    if (!services || authStatus !== "authorized") return;

    const unsubscribe = onSnapshot(
      collection(services.db, "menuOverrides"),
      (snapshot) => {
        const next: Record<string, boolean> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (typeof data.inStock === "boolean") {
            next[docSnap.id] = data.inStock;
          }
        });
        setMenuOverrides(next);
      },
      () => {
        // Non-fatal transient listener error
      }
    );

    return () => unsubscribe();
  }, [authStatus]);

  const menuItems = React.useMemo(
    () =>
      customMenuMeta.map((item) =>
        Object.prototype.hasOwnProperty.call(menuOverrides, item.id)
          ? { ...item, inStock: menuOverrides[item.id] }
          : item
      ),
    [customMenuMeta, menuOverrides]
  );

  const saveMenuMeta = (items: MenuItem[]) => {
    setCustomMenuMeta(items);
    try {
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore
    }
  };

  const savePromos = (newPromos: PromoBanner[]) => {
    setPromos(newPromos);
    try {
      localStorage.setItem(PROMOS_STORAGE_KEY, JSON.stringify(newPromos));
    } catch {
      // Ignore
    }
  };

  const signInWithGoogleAdmin = useCallback(async (): Promise<AdminAuthActionResult> => {
    const services = getFirebaseAdminClient();
    if (!services) {
      return { ok: false, message: "Firebase configuration is unavailable." };
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    try {
      await signInWithPopup(services.auth, provider);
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
          return { ok: false, message: mapAdminAuthError(redirectError) };
        }
      }
      return { ok: false, message: mapAdminAuthError(error) };
    }
  }, []);

  const signInWithEmailAdmin = useCallback(
    async (email: string, password: string): Promise<AdminAuthActionResult> => {
      const services = getFirebaseAdminClient();
      if (!services) {
        return { ok: false, message: "Firebase configuration is unavailable." };
      }
      try {
        await signInWithEmailAndPassword(services.auth, email.trim(), password);
        return { ok: true };
      } catch (error) {
        return { ok: false, message: mapAdminAuthError(error) };
      }
    },
    []
  );

  const sendResetEmailAdmin = useCallback(async (email: string): Promise<AdminAuthActionResult> => {
    const services = getFirebaseAdminClient();
    if (!services) {
      return { ok: false, message: "Firebase configuration is unavailable." };
    }
    try {
      await sendPasswordResetEmail(services.auth, email.trim());
      return { ok: true, message: "Password reset email sent to your inbox." };
    } catch (error) {
      return { ok: false, message: mapAdminAuthError(error) };
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    const services = getFirebaseAdminClient();
    if (services) {
      await signOut(services.auth);
    }
    setAdminUser(null);
    setAuthStatus("signed_out");
  }, []);

  const updateMenuItem = (id: string, updates: Partial<MenuItem>) => {
    const updated = customMenuMeta.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    saveMenuMeta(updated);
  };

  const toggleInStock = async (id: string) => {
    const currentItem = menuItems.find((item) => item.id === id);
    if (!currentItem) return;
    const nextInStock = !currentItem.inStock;

    setMenuOverrides((prev) => ({ ...prev, [id]: nextInStock }));
    const updated = customMenuMeta.map((item) =>
      item.id === id ? { ...item, inStock: nextInStock } : item
    );
    saveMenuMeta(updated);

    const services = getFirebaseAdminClient();
    if (services && authStatus === "authorized") {
      try {
        await setDoc(doc(services.db, "menuOverrides", id), {
          inStock: nextInStock,
          updatedAt: new Date().toISOString(),
        });
      } catch {
        // Local override still reflected; next snapshot reconciles
      }
    }
  };

  const toggleBestSeller = (id: string) => {
    const updated = customMenuMeta.map((item) =>
      item.id === id ? { ...item, isBestSeller: !item.isBestSeller } : item
    );
    saveMenuMeta(updated);
  };

  const resetAllDefaults = async () => {
    saveMenuMeta(INITIAL_MENU_ITEMS);
    savePromos(PROMO_BANNERS);
    setMenuOverrides({});
    try {
      localStorage.removeItem(MENU_STORAGE_KEY);
      localStorage.removeItem(PROMOS_STORAGE_KEY);
    } catch {
      // Ignore
    }

    const services = getFirebaseAdminClient();
    if (services && authStatus === "authorized") {
      const overrideKeys = Object.keys(menuOverrides);
      if (overrideKeys.length > 0) {
        try {
          const batch = writeBatch(services.db);
          overrideKeys.forEach((itemId) => {
            batch.delete(doc(services.db, "menuOverrides", itemId));
          });
          await batch.commit();
        } catch {
          await Promise.allSettled(
            overrideKeys.map((itemId) =>
              deleteDoc(doc(services.db, "menuOverrides", itemId))
            )
          );
        }
      }
    }
  };

  const updatePromo = (id: string, updates: Partial<PromoBanner>) => {
    const updated = promos.map((promo) => (promo.id === id ? { ...promo, ...updates } : promo));
    savePromos(updated);
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminOpen,
        setIsAdminOpen,
        isAdminLoggedIn: authStatus === "authorized",
        authStatus,
        adminUser,
        authError,
        firebaseReady,
        signInWithGoogleAdmin,
        signInWithEmailAdmin,
        sendResetEmailAdmin,
        logoutAdmin,
        menuItems,
        updateMenuItem,
        toggleInStock,
        toggleBestSeller,
        promos,
        updatePromo,
        resetAllDefaults,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
