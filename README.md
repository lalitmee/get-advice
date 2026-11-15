# Get Advice — Wisdom Studio & Journal

An editorial wisdom studio, daily advice ritual, and personal reflection journal powered by the [AdviceSlip API](https://api.adviceslip.com/), built with React 19, TypeScript, Vite 8, and Tailwind CSS v4.

## Features

- **Daily Slip & Shuffle Studio:** Deterministic daily advice (cached locally for the day) alongside instant random shuffle.
- **Editorial Card Themes & Aspect Ratios:** Switch between 5 curated themes (*Editorial Paper*, *Midnight Ink*, *Warm Terracotta*, *Forest Sage*, *Typewriter Mono*) and `16:9`, `1:1`, or `4:5` ratios.
- **1-Click PNG Export & Sharing:** Export any styled card as a 2x PNG via `html-to-image`, copy as text, or share via the Web Share API.
- **Personal Vault & Reflections:** Save advice slips to `localStorage`, attach personal reflection notes and tags, and export/import your vault as JSON.
- **Unified Search:** Debounced live search across both the AdviceSlip API and your saved vault (with `AbortController` cancellation).
- **Keyboard Shortcuts:**
  - `Space` or `→` — Next advice
  - `S` — Save / unsave current slip
  - `E` — Export card as PNG
  - `/` — Jump to Search
- **Offline-First PWA:** Includes `manifest.json` and a lightweight Service Worker (`public/sw.js`).

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Bundler:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons & Export:** `lucide-react`, `html-to-image`
- **Networking:** Native `fetch` with `AbortSignal` (zero HTTP client dependencies)

## Scripts

```bash
pnpm start         # Start Vite dev server
pnpm run typecheck # Run TypeScript type checking (tsc --noEmit)
pnpm run build     # Typecheck and build production bundle to dist/
pnpm run preview   # Preview production build locally
```
