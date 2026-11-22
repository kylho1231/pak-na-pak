"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";

interface ThreeDTiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxRotation?: number; // Maximum tilt angle in degrees (default: 10)
  glareEffect?: boolean;
  scaleOnHover?: number; // default: 1.02
}

export default function ThreeDTiltCard({
  children,
  className = "",
  maxRotation = 8,
  glareEffect = true,
  scaleOnHover = 1.02,
}: ThreeDTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Check user motion preferences for accessibility (UI/UX Pro Max Priority 1 & 7)
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || !cardRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      const clientX = e.clientX;
      const clientY = e.clientY;

      // Normalized coordinates from -0.5 to 0.5
      const normX = (clientX - rect.left) / rect.width - 0.5;
      const normY = (clientY - rect.top) / rect.height - 0.5;

      // Invert Y for natural perspective tilt
      const rotX = -normY * maxRotation;
      const rotY = normX * maxRotation;

      setTilt({ x: rotX, y: rotY });

      if (glareEffect) {
        setGlare({
          x: ((clientX - rect.left) / rect.width) * 100,
          y: ((clientY - rect.top) / rect.height) * 100,
          opacity: 0.22,
        });
      }
    },
    [maxRotation, glareEffect, prefersReducedMotion]
  );

  const handlePointerEnter = () => {
    if (!prefersReducedMotion) {
      setIsHovered(true);
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const transformStyle = prefersReducedMotion
    ? undefined
    : {
        transform: isHovered
          ? `perspective(1000px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg) scale(${scaleOnHover})`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)",
        transition: isHovered
          ? "transform 150ms cubic-bezier(0.2, 0.8, 0.2, 1)"
          : "transform 400ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        transformStyle: "preserve-3d" as const,
        willChange: "transform",
      };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={transformStyle}
      className={`relative ${className}`}
    >
      {children}

      {/* Subtle dynamic 3D glare effect */}
      {glareEffect && !prefersReducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 rounded-3xl overflow-hidden transition-opacity duration-300 z-20"
          style={{
            background: isHovered
              ? `radial-gradient(circle 280px at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, ${glare.opacity}), transparent 70%)`
              : "none",
            opacity: isHovered ? 1 : 0,
          }}
        />
      )}
    </div>
  );
}