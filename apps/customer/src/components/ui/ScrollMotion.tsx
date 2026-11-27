"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { PAK_EASE, PAK_SCROLL_VIEWPORT, PAK_SPRINGS, PAK_STAGGER } from "@/lib/motion";

/**
 * Scroll-linked horizontal progress bar rendered inside the sticky header.
 * Uses GPU-only scaleX transform and hides animation cleanly when reduced motion is enabled.
 */
export function ScrollProgressBar({ className = "" }: { className?: string }) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, PAK_SPRINGS.progress);

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`h-[3px] w-full bg-zinc-900/80 overflow-hidden pointer-events-none ${className}`}
    >
      <motion.div
        style={{ scaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-amber-400 via-pak-yellow to-yellow-300 shadow-[0_0_8px_rgba(255,199,0,0.45)]"
      />
    </div>
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * One-shot viewport entrance reveal using transform + opacity only.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  y = 18,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={PAK_SCROLL_VIEWPORT}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45, delay, ease: PAK_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollStaggerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

const buildStaggerContainer = (staggerDelay: number): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: 0.04,
    },
  },
});

export const scrollStaggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: PAK_EASE },
  },
};

/**
 * Staggered viewport entrance container for grids and card rows.
 */
export function ScrollStagger({
  children,
  className = "",
  staggerDelay = PAK_STAGGER.normal,
}: ScrollStaggerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={shouldReduceMotion ? undefined : buildStaggerContainer(staggerDelay)}
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView={shouldReduceMotion ? undefined : "visible"}
      viewport={PAK_SCROLL_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Child item inside a <ScrollStagger> grid.
 */
export function ScrollStaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={shouldReduceMotion ? undefined : scrollStaggerItemVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollParallaxProps {
  children: React.ReactNode;
  className?: string;
  offsetRange?: [number, number];
}

/**
 * Gentle GPU transform-only vertical parallax tied to element scroll progress.
 */
export function ScrollParallax({
  children,
  className = "",
  offsetRange = [12, -12],
}: ScrollParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], offsetRange);

  return (
    <motion.div ref={ref} style={shouldReduceMotion ? undefined : { y }} className={className}>
      {children}
    </motion.div>
  );
}
