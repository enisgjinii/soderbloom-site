"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Page-level GSAP choreography, re-run on every route change:
 *  - [data-reveal]   fade + rise when scrolled into view (value = distance in px)
 *  - [data-stagger]  children rise in sequence
 *  - [data-parallax] slow vertical drift of media (value = % travel)
 *  - main h1/h2/.lead reveal automatically on pages that don't opt in.
 * Everything is skipped under prefers-reduced-motion, and content is visible without JS.
 */
export function MotionRoot() {
  const pathname = usePathname();
  useEffect(() => {
    if (reduced()) return;
    // Reveal rule: an element is revealed as soon as its top edge is above ~92% of the viewport, so anything
    // the user has scrolled to OR past is always shown, however fast they scroll.
    const pending = new Set<HTMLElement>();
    let raf = 0;
    const check = () => {
      raf = 0;
      const limit = window.innerHeight * 0.92;
      for (const el of pending) {
        if (el.getBoundingClientRect().top < limit) {
          pending.delete(el);
          gsap.to(el, { opacity: 1, y: 0, duration: 0.95, ease: "power3.out", delay: Number(el.dataset.delay) || 0, overwrite: true });
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const reveal = (el: HTMLElement, y: number) => {
      gsap.set(el, { opacity: 0, y });
      pending.add(el);
    };
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => reveal(el, Number(el.dataset.reveal) || 32));

      // Staggered groups: each child is observed on its own so the cascade follows the scroll.
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((g) => {
        Array.from(g.children).forEach((c, i) => {
          (c as HTMLElement).dataset.delay = String(Math.min(i, 4) * 0.09);
          reveal(c as HTMLElement, 36);
        });
      });

      // Pages that haven't opted in still get a quiet heading reveal.
      gsap.utils.toArray<HTMLElement>("main h1:not([data-reveal]):not([data-hero]), main h2:not([data-reveal]), main .lead:not([data-reveal])").forEach((el) => {
        if (el.closest("[data-stagger], [data-story]")) return;
        reveal(el, 22);
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -(Number(el.dataset.parallax) || 10) }, { yPercent: Number(el.dataset.parallax) || 10, ease: "none", scrollTrigger: { trigger: el.parentElement!, start: "top bottom", end: "bottom top", scrub: true } });
      });

      gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((el) => {
        gsap.fromTo(el, { xPercent: 0 }, { xPercent: -Number(el.dataset.marquee || 18), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    });
    schedule();
    document.documentElement.dataset.motion = "ready";
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      clearTimeout(t);
      delete document.documentElement.dataset.motion;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      ctx.revert();
      gsap.set("[data-reveal], [data-stagger] > *", { clearProps: "opacity,transform" });
    };
  }, [pathname]);
  return null;
}
