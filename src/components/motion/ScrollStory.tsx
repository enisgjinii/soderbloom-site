"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Render } from "@/components/site/Render";
import { formatUSD } from "@/lib/dock/pricing";

gsap.registerPlugin(ScrollTrigger);

export interface StoryStep {
  title: string;
  body: string;
  render: string;
  alt: string;
  /** cents: the real engine price of this layout */
  price: number;
  line: string;
  href: string;
}

/**
 * Scroll-driven product story (GSAP ScrollTrigger, scrubbed): the pinned stage crossfades through real
 * renders of valid configurations while the price counts to each layout's engine-computed subtotal.
 * Below 1024px, or with reduced motion, it's a plain stacked list.
 */
export function ScrollStory({ steps }: { steps: StoryStep[] }) {
  const root = useRef<HTMLDivElement>(null);
  const price = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      el.classList.add("story-live");
      const imgs = gsap.utils.toArray<HTMLElement>("[data-story-img]", el);
      const txt = gsap.utils.toArray<HTMLElement>("[data-story-text]", el);
      const lines = gsap.utils.toArray<HTMLElement>("[data-story-line]", el);
      const state = { p: steps[0]!.price };
      const paint = () => price.current && (price.current.textContent = formatUSD(Math.round(state.p / 100) * 100));
      gsap.set(imgs.slice(1), { opacity: 0 });
      gsap.set(txt.slice(1), { opacity: 0, y: 30 });
      gsap.set(lines.slice(1), { opacity: 0 });
      paint();
      const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: el, start: "top top+=76", end: "bottom bottom", scrub: 0.6 } });
      steps.forEach((s, i) => {
        if (i === 0) return;
        const t = i - 0.45;
        tl.to(imgs[i - 1]!, { opacity: 0, scale: 0.98, duration: 0.5 }, t)
          .fromTo(imgs[i]!, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.5 }, t)
          .to(txt[i - 1]!, { opacity: 0, y: -30, duration: 0.35 }, t)
          .fromTo(txt[i]!, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45 }, t + 0.2)
          .to(lines[i - 1]!, { opacity: 0, duration: 0.3 }, t)
          .to(lines[i]!, { opacity: 1, duration: 0.3 }, t + 0.2)
          .to(state, { p: s.price, duration: 0.5, onUpdate: paint }, t);
      });
      tl.to(bar.current, { scaleX: 1, ease: "none", duration: steps.length - 1 }, 0);
      return () => {
        el.classList.remove("story-live");
        gsap.set([...imgs, ...txt, ...lines], { clearProps: "all" });
        price.current && (price.current.textContent = formatUSD(steps[0]!.price));
      };
    });
    return () => mm.revert();
  }, [steps]);

  return (
    <div ref={root} className="group/story relative lg:h-[420vh] [&.story-live]:block" data-story>
      <div className="lg:sticky lg:top-[76px] lg:h-[calc(100dvh-76px)]">
        <div className="container-x grid gap-10 py-14 lg:h-full lg:grid-cols-[0.8fr_1.4fr] lg:items-center lg:py-0">
          <div className="relative lg:h-[22rem]">
            {steps.map((s, i) => (
              <div key={i} data-story-text className="mb-14 last:mb-0 lg:absolute lg:inset-x-0 lg:top-0 lg:mb-0">
                <p className="text-sm font-semibold text-white/50">0{i + 1} / 0{steps.length}</p>
                <h3 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{s.title}</h3>
                <p className="mt-4 max-w-sm text-lg text-white/70">{s.body}</p>
                <div className="mt-6 lg:hidden">
                  <Render name={s.render} alt={s.alt} sizes="100vw" className="w-full rounded-3xl" />
                  <p className="mt-2 text-sm text-white/60">{s.line} · <strong className="text-white">{formatUSD(s.price)}</strong></p>
                </div>
              </div>
            ))}
          </div>
          <div className="relative hidden lg:block">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem] bg-black/40">
              {steps.map((s, i) => (
                <div key={i} data-story-img className="absolute inset-0">
                  <Render name={s.render} alt={s.alt} sizes="55vw" priority={i === 0} className="h-full w-full object-cover" />
                </div>
              ))}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/70 to-transparent p-5">
                <div className="relative h-12 min-w-[16rem]">
                  {steps.map((s, i) => (
                    <p key={i} data-story-line className="absolute inset-0 text-sm text-white/85">{s.line}</p>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/60">Estimated product subtotal</p>
                  <span ref={price} className="font-display text-3xl font-semibold tabular-nums">{formatUSD(steps[0]!.price)}</span>
                </div>
              </div>
            </div>
            <div className="mt-5 h-0.5 overflow-hidden rounded bg-white/15">
              <div ref={bar} className="h-full origin-left scale-x-0 bg-white" />
            </div>
            <div className="mt-5 flex justify-end">
              <Link href={steps[steps.length - 1]!.href} className="text-sm font-medium text-[#35b5eb] hover:underline">Open this layout in the builder ›</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
