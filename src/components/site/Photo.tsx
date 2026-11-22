"use client";

import Image from "next/image";
import { useState } from "react";
import { img } from "@/data/company";

/**
 * Official photography loaded from soderbloom.com through next/image (resized + AVIF/WebP).
 * If the remote photo can't load, a neutral placeholder is shown instead of a broken image.
 */
export function Photo({
  file,
  alt,
  w,
  h,
  className = "",
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  fill = false,
}: {
  file: string;
  alt: string;
  w?: number;
  h?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`grid place-items-center bg-surface-2 text-center text-xs text-muted ${className}`} role="img" aria-label={alt} style={fill ? { position: "absolute", inset: 0 } : { aspectRatio: w && h ? `${w}/${h}` : "4/3" }}>
        <span className="px-3">Photo unavailable right now</span>
      </div>
    );
  }
  return fill ? (
    <Image src={img(file)} alt={alt} sizes={sizes} priority={priority} onError={() => setFailed(true)} className={className} fill />
  ) : (
    <Image src={img(file)} alt={alt} sizes={sizes} priority={priority} onError={() => setFailed(true)} className={className} width={w ?? 1200} height={h ?? 800} />
  );
}
