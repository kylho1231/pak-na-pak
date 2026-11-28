"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { INITIAL_MENU_ITEMS, PROMO_BANNERS } from "@pak-na-pak/shared";
import type { MenuItem, PromoBanner } from "@pak-na-pak/shared";

interface AdminContextType {
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isAdminLoggedIn: boolean;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;
  menuItems: MenuItem[];
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  toggleInStock: (id: string) => void;
  toggleBestSeller: (id: string) => void;
  promos: PromoBanner[];
  updatePromo: (id: string, updates: Partial<PromoBanner>) => void;
  resetAllDefaults: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const MENU_STORAGE_KEY = "pak_na_pak_menu_custom_v1";
const PROMOS_STORAGE_KEY = "pak_na_pak_promos_custom_v1";
const ADMIN_AUTH_KEY = "pak_na_pak_admin_auth";

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [promos, setPromos] = useState<PromoBanner[]>(PROMO_BANNERS);

  // Initialize from localStorage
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
          setMenuItems([...merged, ...additions]);
        }
      }
      const storedPromos = localStorage.getItem(PROMOS_STORAGE_KEY);
      if (storedPromos) {
        setPromos(JSON.parse(storedPromos));
      }
      const isAuth = localStorage.getItem(ADMIN_AUTH_KEY);
      if (isAuth === "true") {
        setIsAdminLoggedIn(true);
      }
      // Check secret ?admin=true query parameter
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "true") {
        setIsAdminOpen(true);
      }
    } catch {
      // Ignore
    }

    // Secret owner shortcut: Ctrl+Shift+A or Alt+Shift+A opens the admin menu privately
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.altKey) && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        setIsAdminOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Save menu changes
  const saveMenuItems = (items: MenuItem[]) => {
    setMenuItems(items);
    try {
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore
    }
  };

  // Save promos changes
  const savePromos = (newPromos: PromoBanner[]) => {
    setPromos(newPromos);
    try {
      localStorage.setItem(PROMOS_STORAGE_KEY, JSON.stringify(newPromos));
    } catch {
      // Ignore
    }
  };

  const loginAdmin = (pin: string) => {
    const cleanPin = pin.trim().toLowerCase();
    // Accepted store owner / staff PINs
    if (
      cleanPin === "pak" ||
      cleanPin === "1234" ||
      cleanPin === "admin" ||
      cleanPin === "0000" ||
      cleanPin === "8888" ||
      cleanPin === "porkever"
    ) {
      setIsAdminLoggedIn(true);
      try {
        localStorage.setItem(ADMIN_AUTH_KEY, "true");
      } catch {
        // Ignore
      }
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    try {
      localStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // Ignore
    }
  };

  const updateMenuItem = (id: string, updates: Partial<MenuItem>) => {
    const updated = menuItems.map((item) => (item.id === id ? { ...item, ...updates } : item));
    saveMenuItems(updated);
  };

  const toggleInStock = (id: string) => {
    const updated = menuItems.map((item) =>
      item.id === id ? { ...item, inStock: !item.inStock } : item
    );
    saveMenuItems(updated);
  };

  const toggleBestSeller = (id: string) => {
    const updated = menuItems.map((item) =>
      item.id === id ? { ...item, isBestSeller: !item.isBestSeller } : item
    );
    saveMenuItems(updated);
  };

  const updatePromo = (id: string, updates: Partial<PromoBanner>) => {
    const updated = promos.map((promo) => (promo.id === id ? { ...promo, ...updates } : promo));
    savePromos(updated);
  };

  const resetAllDefaults = () => {
    saveMenuItems(INITIAL_MENU_ITEMS);
    savePromos(PROMO_BANNERS);
    try {
      localStorage.removeItem(MENU_STORAGE_KEY);
      localStorage.removeItem(PROMOS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminOpen,
        setIsAdminOpen,
        isAdminLoggedIn,
        loginAdmin,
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
