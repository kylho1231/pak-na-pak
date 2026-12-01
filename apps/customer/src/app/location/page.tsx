"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Armchair } from "lucide-react";
import LocationSection from "@/components/home/LocationSection";
import TableMapSection from "@/components/home/TableMapSection";

export default function LocationPage() {
  const [locationTab, setLocationTab] = useState<"branches" | "floor-map">("branches");
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="min-h-[calc(100vh-140px)] bg-pak-cream">
      {/* Compact Top Switcher so both Store Locations and 18-Table Live Map need zero scrolling */}
      <div className="bg-pak-black border-b border-zinc-800 px-4 py-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <h1 className="font-display font-black text-xl sm:text-2xl text-white">
              Locations &amp; Live Table Availability
            </h1>
            <p className="text-xs text-zinc-400">
              Switch views directly without scrolling down.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Location views"
            className="inline-flex bg-zinc-900 p-1 rounded-2xl border border-zinc-800 relative"
          >
            {[
              { id: "branches" as const, label: "Branches, Map & Book", icon: MapPin },
              { id: "floor-map" as const, label: "San Jose 18-Table Map", icon: Armchair },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = locationTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLocationTab(tab.id)}
                  className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow ${
                    active ? "text-pak-black" : "text-zinc-300 hover:text-pak-yellow"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="locationPageTabPill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 bg-pak-yellow rounded-xl -z-10 shadow"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <motion.div
          role="tabpanel"
          aria-label="Branches, Map & Book"
          hidden={locationTab !== "branches"}
          initial={false}
          animate={
            locationTab === "branches"
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: shouldReduceMotion ? 0 : 8 }
          }
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }}
        >
          <LocationSection />
        </motion.div>

        <motion.div
          role="tabpanel"
          aria-label="San Jose 18-Table Map"
          hidden={locationTab !== "floor-map"}
          initial={false}
          animate={
            locationTab === "floor-map"
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: shouldReduceMotion ? 0 : 8 }
          }
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }}
        >
          <TableMapSection />
        </motion.div>
      </div>
    </div>
  );
}
