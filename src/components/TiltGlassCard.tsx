"use client";

import React, { useRef, useState } from "react";

interface TiltGlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function TiltGlassCard({ children, className = "", onClick }: TiltGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTiltStyle] = useState<{
    transform: string;
    glowX: string;
    glowY: string;
    glowOpacity: number;
  }>({
    transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)",
    glowX: "50%",
    glowY: "50%",
    glowOpacity: 0,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rotY = (px - 0.5) * 6.5;
    const rotX = -(py - 0.5) * 6.5;
    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0,-3px,0)`,
      glowX: `${Math.round(px * 100)}%`,
      glowY: `${Math.round(py * 100)}%`,
      glowOpacity: 1,
    });
  };

  const handlePointerLeave = () => {
    setTiltStyle((prev) => ({
      ...prev,
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)",
      glowOpacity: 0,
    }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ transform: tiltStyle.transform }}
      className={`apple-glass relative overflow-hidden rounded-3xl transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tiltStyle.glowOpacity,
          background: `radial-gradient(420px circle at ${tiltStyle.glowX} ${tiltStyle.glowY}, rgba(41, 151, 255, 0.14), rgba(255, 255, 255, 0.05) 38%, transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
