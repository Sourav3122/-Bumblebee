"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const doodles = [
  // Heart
  (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" {...props}>
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  ),
  // Plus
  (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" {...props}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  // Stethoscope
  (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" {...props}>
      <path d="M5 2a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zM19 2a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3zM5 10v1a7 7 0 0 0 7 7h0a7 7 0 0 0 7-7v-1" />
      <path d="M12 18v3a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-3" />
      <circle cx="12" cy="18" r="3" fill="currentColor" />
    </svg>
  ),
   // Pill
  (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" {...props}>
        <path d="M12 2a10 10 0 00-10 10 10 10 0 0010 10 10 10 0 0010-10A10 10 0 0012 2zm0 18a8 8 0 118-8 8 8 0 01-8 8z" />
        <path d="M12 4v16" />
    </svg>
  ),
  // DNA
  (props: React.SVGProps<SVGSVGElement>) => (
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" {...props}>
        <path d="M4.5 12.5c4-4 8-4 12 0" />
        <path d="M19.5 7.5c-4 4-8 4-12 0" />
        <path d="M16.5 3.5c-4 4-8 4-12 0" />
        <path d="M11.5 20.5c-4-4-8-4-12 0" />
        <path d="M4 4l16 16" />
        <path d="M20 4L4 20" />
    </svg>
  ),
];

interface DoodleInfo {
  id: number;
  Component: React.FC<React.SVGProps<SVGSVGElement>>;
  style: React.CSSProperties;
}

const generateDoodles = (count: number): DoodleInfo[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    Component: doodles[Math.floor(Math.random() * doodles.length)],
    style: {
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      transform: `rotate(${Math.random() * 360}deg) scale(${Math.random() * 0.5 + 0.5})`,
      width: `${Math.random() * 60 + 40}px`,
      height: `${Math.random() * 60 + 40}px`,
    },
  }));
};

export function HealthcareDoodles() {
  const [generatedDoodles, setGeneratedDoodles] = useState<DoodleInfo[]>([]);

  useEffect(() => {
    setGeneratedDoodles(generateDoodles(20));
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full -z-10 overflow-hidden">
      {generatedDoodles.map(({ id, Component, style }) => (
        <Component
          key={id}
          className="absolute text-primary/10 opacity-50"
          style={style}
        />
      ))}
    </div>
  );
}
