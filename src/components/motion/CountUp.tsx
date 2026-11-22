"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";

/** Number that counts up (anime.js) when it scrolls into view. The final value is in the HTML, so it's correct without JS. */
export function CountUp({ to, prefix = "", suffix = "", className = "" }: { to: number; prefix?: string; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const state = { v: 0 };
    el.textContent = `${prefix}0${suffix}`;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        animate(state, { v: to, duration: 1600, ease: "outExpo", onUpdate: () => (el.textContent = `${prefix}${Math.round(state.v).toLocaleString("en-US")}${suffix}`) });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to, prefix, suffix]);
  return (
    <span ref={ref} className={className} aria-label={`${prefix}${to.toLocaleString("en-US")}${suffix}`}>
      {prefix}{to.toLocaleString("en-US")}{suffix}
    </span>
  );
}
