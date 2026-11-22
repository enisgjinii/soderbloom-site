"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { animate, stagger } from "animejs";
import { COMPANY, NAV } from "@/data/company";
import { KEYS, writeString } from "@/lib/storage";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="26" height="26" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="9" fill="#037fbb" />
        <path d="M6 24 L13 11 L17 18 L21 11 L28 24" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className="font-display text-[1.05rem] font-semibold tracking-tight">Aluma-Lite</span>
    </span>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    setDark(attr ? attr === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);
  return (
    <button
      className="btn btn-ghost !min-h-9 !w-9 !p-0"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => {
        const next = dark ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        writeString(KEYS.theme, next);
        setDark(!dark);
      }}
    >
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) animate("#mobile-menu li", { opacity: [0, 1], translateY: [24, 0], delay: stagger(45, { start: 80 }), duration: 650, ease: "outExpo" });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="glass-nav sticky top-0 z-40 border-b border-line/70" style={{ ["--header-h" as string]: "76px" }}>
      <div className="bg-surface-2 px-3 py-1.5 text-center text-[0.7rem] leading-tight text-muted" data-testid="demo-banner">
        Independent concept demo for Soderbloom&rsquo;s. <span className="hidden sm:inline">Not the official site or an authorized sales channel; nothing you enter here is sent to the company.</span>
      </div>
      <div className="container-x flex h-12 items-center justify-between gap-3">
        <Link href="/" aria-label="Aluma-Lite by Soderbloom's — home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={`rounded-full px-3 py-1.5 text-[0.8rem] transition hover:text-accent-text ${active(n.href) ? "font-semibold text-ink" : "text-muted"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <a href={COMPANY.phoneHref} className="hidden px-3 text-[0.8rem] text-muted hover:text-accent-text lg:inline" aria-label={`Call ${COMPANY.phone}`}>
            {COMPANY.phone}
          </a>
          <ThemeToggle />
          <Link href="/dock-configurator" className="btn btn-primary btn-sm hidden !min-h-8 !px-4 sm:inline-flex" data-testid="nav-build">
            Build your dock
          </Link>
          <button className="btn btn-ghost !min-h-10 !w-10 !p-0 xl:hidden" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)} data-testid="menu-open">
            <Menu size={20} />
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" className="fixed inset-0 z-50 flex flex-col bg-bg" data-testid="mobile-menu">
          <div className="container-x flex h-12 shrink-0 items-center justify-between border-b border-line">
            <Logo />
            <button ref={closeRef} className="btn btn-secondary !min-h-10 !w-10 !p-0" aria-label="Close menu" onClick={() => setOpen(false)} data-testid="menu-close">
              <X size={20} />
            </button>
          </div>
          <nav aria-label="Mobile" className="container-x flex-1 overflow-y-auto py-4">
            <Link href="/dock-configurator" className="btn btn-primary mb-4 w-full">
              Build your dock
            </Link>
            <ul className="divide-y divide-line">
              {[{ href: "/", label: "Home" }, ...NAV, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }, { href: "/faq", label: "FAQ" }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="flex min-h-14 items-center justify-between font-display text-3xl font-semibold tracking-tight" aria-current={pathname === n.href ? "page" : undefined}>
                    {n.label}
                    <span aria-hidden className="text-muted">›</span>
                  </Link>
                </li>
              ))}
            </ul>
            <a href={COMPANY.phoneHref} className="btn btn-secondary mt-6 w-full">
              Call {COMPANY.phone}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
