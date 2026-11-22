"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { GALLERY_CATEGORIES, type GalleryCategory, type GalleryItem } from "@/data/gallery";
import { Photo } from "./Photo";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [cat, setCat] = useState<GalleryCategory | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const last = useRef<HTMLElement | null>(null);
  const shown = useMemo(() => items.filter((i) => cat === "all" || i.category === cat), [items, cat]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const close = () => {
    setOpen(null);
    last.current?.focus();
  };
  const step = (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + shown.length) % shown.length));
  const cur = open !== null ? shown[open] : null;

  return (
    <div>
      <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-2">
        {GALLERY_CATEGORIES.map((c) => {
          const n = c.id === "all" ? items.length : items.filter((i) => i.category === c.id).length;
          return (
            <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={`btn btn-sm ${cat === c.id ? "btn-primary" : "btn-secondary"}`} data-testid={`gallery-filter-${c.id}`}>
              {c.label} <span className="opacity-70">{n}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{shown.length} photos shown</p>
      <ul className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3" data-testid="gallery-list">
        {shown.map((g, i) => (
          <li key={g.id} className="mb-4 break-inside-avoid">
            <button
              className="group relative block w-full overflow-hidden rounded-2xl bg-surface-2"
              onClick={(e) => {
                last.current = e.currentTarget;
                setOpen(i);
              }}
              aria-label={`Open photo: ${g.alt}`}
              data-testid="gallery-item"
            >
              <Photo file={g.file} alt={g.alt} w={g.w} h={g.h} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-auto w-full transition duration-500 group-hover:scale-[1.03]" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dlg}
        aria-label="Photo viewer"
        onClose={() => setOpen(null)}
        onCancel={() => setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => e.target === dlg.current && close()}
        className="m-auto h-[100dvh] w-screen max-w-none bg-transparent p-0 backdrop:bg-black/85"
        data-testid="lightbox"
      >
        {cur && (
          <div className="relative flex h-full w-full flex-col items-center justify-center p-3 sm:p-8">
            <div className="relative h-full max-h-[80dvh] w-full max-w-6xl">
              <Photo file={cur.file} alt={cur.alt} fill sizes="100vw" priority className="object-contain" />
            </div>
            <p className="mt-3 max-w-2xl text-center text-sm text-white/90">{cur.alt}</p>
            <button className="btn btn-secondary absolute right-3 top-3 !min-h-11 !w-11 !p-0" onClick={close} aria-label="Close photo viewer" data-testid="lightbox-close"><X size={20} /></button>
            <button className="btn btn-secondary absolute left-2 top-1/2 !min-h-11 !w-11 -translate-y-1/2 !p-0" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft size={22} /></button>
            <button className="btn btn-secondary absolute right-2 top-1/2 !min-h-11 !w-11 -translate-y-1/2 !p-0" onClick={() => step(1)} aria-label="Next photo"><ChevronRight size={22} /></button>
          </div>
        )}
      </dialog>
    </div>
  );
}
