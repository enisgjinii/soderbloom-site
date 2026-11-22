"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Big statement whose words light up as you scroll through it (GSAP scrub). */
export function WordReveal({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = el.querySelectorAll(".word");
    const ctx = gsap.context(() => {
      gsap.fromTo(words, { opacity: 0.18 }, { opacity: 1, ease: "none", stagger: 0.5, scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.4 } });
    });
    return () => ctx.revert();
  }, []);
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="word">{w}{" "}</span>
      ))}
    </p>
  );
}
