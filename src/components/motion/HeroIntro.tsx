"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, stagger } from "animejs";

/** anime.js entrance for the hero copy: children marked data-hero rise in sequence. */
export function HeroIntro({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>("[data-hero]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((i) => (i.style.opacity = "1"));
      return;
    }
    const a = animate(items, { opacity: [0, 1], translateY: [34, 0], delay: stagger(120, { start: 150 }), duration: 1100, ease: "outExpo" });
    return () => {
      a.revert();
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
