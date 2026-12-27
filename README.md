# Aluma-Lite concept demo — Soderbloom's Manufacturing

An **independent concept demonstration** of a rebuilt Soderbloom's Manufacturing website and an interactive 3D dock configurator
for Aluma-Lite roll-in aluminum docks. It has **not** been reviewed or approved by Soderbloom's, is **not** an authorized sales
channel, and must not be published to the company's domain. Nothing submitted through it is sent to the company.

Stack: Next.js 16 (App Router) · TypeScript (strict) · React 19 · Tailwind CSS 4 · three.js + React Three Fiber + drei ·
Zustand · Zod · React Hook Form · jsPDF · Vitest · Playwright. (shadcn/ui and Radix were not added: native `<details>`,
`<dialog>` and a few small components cover the needs with less JavaScript.)

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm build && pnpm start
```

| Command | What it does |
|---|---|
| `pnpm test` | Vitest: pricing, layout rules, store (undo/redo), serialization, catalog integrity (67 tests) |
| `pnpm test:e2e` | Playwright: builds, starts the app, runs desktop + mobile journeys (needs `pnpm exec playwright install chromium` once) |
| `pnpm typecheck` / `pnpm lint` | `tsc --noEmit` / ESLint |
| `pnpm catalog:check` | Re-run the catalog integrity tests after editing prices |

## Where things live

```
src/data/           Verified business data: catalog.ts (prices, SKUs, series), icehouses, props, dealers, gallery, faq, company
src/lib/dock/       Pure domain logic, no React:
  layout.ts           plan geometry, sockets, snapping, collision, validation
  actions.ts          every user action -> valid next config OR refusal + reason + nearest valid alternative
  pricing.ts          the only place prices are computed (integer cents)
  serialize.ts        zod-validated share codes; configuration reference ids
  presets.ts          sample layouts, built with the same actions as user edits
src/store/          Zustand store (config + undo/redo + selection + tools + camera view)
src/components/configurator/   UI + scene/ (R3F: parts, tubes (instanced), environment, camera rig, overlays)
src/app/            Routes, API routes (/api/quote, /api/contact), sitemap, robots
tests/  e2e/        Vitest and Playwright
```

One authoritative `DockConfig` drives everything: the 3D scene, the itemized estimate, the share code and the PDF are all
derived from it. A failed action never mutates state, so an invalid attachment can never reach the price.

## Pricing

Prices are transcribed from `soderbloom.com/docks.html` ("2026 Pricing", **Sunwalk Wood Series**, the default) and from the two
flyers it links: **Sunwalk 45 Series** and the new-for-2026 **Snap Decking**. Each has its own price list; items a flyer doesn't
list are unavailable for that system until confirmed. All amounts are integer cents in `src/data/catalog.ts`.

- A kit price is looked up by length, never multiplied (16 ft ≠ 2 × 8 ft). 70+ ft is custom → "request pricing", not a number.
- Kits include poles, wheels and hardware for a standard configuration, so none are charged separately; extras are separate lines.
- The total is an **estimated product subtotal**: no shipping, installation, taxes or discounts.
- `/api/quote` receives only a configuration *code* and contact details, re-validates the layout and **re-prices it on the server**.
  Client totals are ignored.

To change prices: edit `src/data/catalog.ts`, bump `PRICE_BOOK_VERSION` / `PRICE_BOOK_CAPTURED_ON`, run `pnpm catalog:check`.
There is deliberately **no `/admin` route**: an admin UI should only ship with real authentication, authorization and storage.
The catalog is typed, validated by tests and swappable for a database-backed loader at one seam (`SERIES`, `ACCESSORIES`).

## Quote delivery (honest by design)

| Setup | Behaviour |
|---|---|
| No env vars (default) | **Demo mode.** Requests are validated and server-priced, then the UI says *"Demo mode: not sent"*. A local reference is kept in the browser. |
| `LEAD_WEBHOOK_URL=https://…` | The server POSTs JSON `{kind, reference, contact, message, quote{lines, subtotalCents…}, configCode}` to your endpoint (CRM, Zapier, serverless function). The UI says "delivered" **only** if it returns 2xx; otherwise it shows a failure with the phone number. |
| `RATE_LIMIT_MAX` | Per-instance in-memory limiter (default 8 / 10 min). Use a shared store in production. |

Do not point `LEAD_WEBHOOK_URL` at the real company's inbox without their authorization.

## Other settings

- `NEXT_PUBLIC_SITE_URL` — canonical/Open Graph origin.
- `NEXT_PUBLIC_ALLOW_INDEXING=true` — robots/meta are `noindex` by default so the demo can't compete with or impersonate soderbloom.com.

## Assumptions to confirm with Soderbloom's

Listed in `ASSUMPTIONS` (`src/data/catalog.ts`) and shown where relevant: 4 ft walkway width (inferred from 4 ft ramps); the
attachment rules (L on the side of the end bay, sundeck/ramp on open ends, wedge in the inside corner of an L); accessory
footprints; units for pole caps/dock wheels/cleats/brackets/clips (treated as "each"); illustrative pole/wheel counts. The 3D dock is modeled from manufacturer references, with visual estimates for unpublished dimensions. Use the wave button in
the viewer to hide the lake and inspect the underframe. The canoe is a scale reference you can hide with the sailboat button. [Scene asset credits and references](public/models/dock/ASSETS.md). Ice-house add-on labels were paired with prices by reading order from a
flattened table and are flagged on the page. The official site says both "over 20 years" and "over 25 years" for docks; this demo
uses "over 20 years".

## Media

Photography belongs to Soderbloom's and is loaded from `www.soderbloom.com/images` through `next/image` for this demo pending
approval (a placeholder shows if a photo is unavailable). The wordmark is an original placeholder, not their logo. Swap in
approved assets via `src/data/gallery.ts` and `src/data/company.ts`.

## Not built (by design or time)

Drag-to-place (placement is click-to-place on highlighted connection points, plus accessible buttons); an ice-house 3D
configurator; real analytics (add a script in `src/app/layout.tsx`); a database/admin; a deployed preview.

## Regenerating the site's render stills

`public/renders/*.jpg` are stills rendered from the live 3D scene. After changing the scene or the presets:
`pnpm build && pnpm exec next start -p 3100` in one terminal, then `node scripts/renders.mjs` (and `sips -Z 1600` / any JPEG optimizer).

## Motion

GSAP (ScrollTrigger) drives scroll choreography: reveals, parallax, the pinned/scrubbed "Build it" story on the home page and the word-by-word
statement. anime.js drives the hero entrance, the animated counters and the mobile menu. Everything is skipped under
`prefers-reduced-motion`, content is visible without JS, and the story falls back to a plain stacked list below 1024px.

---

## Author & maintainer

**Enis Gjini** — Full-Stack Engineer & founder of [ANEN Builds](https://anenbuilds.com)  
Kosovo · Available worldwide

I build software for products that don't fit into templates — real-time 3D configurators, custom commerce platforms, business software and AI-powered tools — from the first interface to the infrastructure behind it.

**Soderbloom — Aluma-Lite Concept Demo** is part of my project portfolio. It is built with Next.js, React, Three.js, Tailwind, TypeScript. See [AUTHOR.md](AUTHOR.md) for my full profile.

[GitHub](https://github.com/enisgjinii) · [Portfolio](https://enis-gjini.framer.website/) · [ANEN Builds](https://anenbuilds.com) · [LinkedIn](https://linkedin.com/in/enisgjinii) · [hello@enis.dev](mailto:hello@enis.dev)
