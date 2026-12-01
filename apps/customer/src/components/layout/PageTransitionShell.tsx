"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

interface PageTransitionShellProps {
  children: React.ReactNode;
}

export default function PageTransitionShell({
  children,
}: PageTransitionShellProps) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const isHomePage = pathname === "/";

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`flex-1 w-full max-w-full overflow-x-clip focus:outline-hidden ${
        isHomePage ? "pb-0" : "pb-24 sm:pb-28"
      }`}
    >
      {/* Top animated progress bar flash when switching navigation views */}
      {!shouldReduceMotion && (
        <motion.div
          key={`bar-${pathname}`}
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-amber-300 via-pak-yellow to-white origin-left z-[70] pointer-events-none"
        />
      )}

      {/* Smooth view transition on nav clicks */}
      <motion.div
        key={pathname}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.992 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
        className="w-full"
      >
        {children}
      </motion.div>
    </main>
  );
}
