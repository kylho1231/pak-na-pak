"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { MENU_ITEMS, type MenuItem } from "@pak-na-pak/shared";
import { getFirebaseClient } from "@/lib/firebase";

/**
 * Merges static base catalog with real-time availability overrides written by Admin Portal.
 */
export function useLiveMenuItems(): MenuItem[] {
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const services = getFirebaseClient();
    if (!services) return;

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
        setOverrides(next);
      },
      () => {
        // Fallback silently to default static catalog stock on transient read errors
      }
    );

    return () => unsubscribe();
  }, []);

  return useMemo(
    () =>
      MENU_ITEMS.map((item) =>
        Object.prototype.hasOwnProperty.call(overrides, item.id)
          ? { ...item, inStock: overrides[item.id] }
          : item
      ),
    [overrides]
  );
}
