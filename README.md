<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# LUTTERME — Ghana's Modern Pulse

A React + TypeScript news and community app with a browser-based publisher AutoWire for Ghana and world news, live Ghana media, and local demo workspaces.

> **Note:** Authentication, article editing and forum activity are local demos stored in your browser. There is no backend; aside from the demo admin credential below, passwords are not verified or stored. The built-in Ghana-focused starter articles are editorial samples. Styling is compiled locally with Tailwind + PostCSS at build time, so the production interface does not depend on a runtime CDN.

## Design & Visual Identity

LUTTERME wears its Ghanaian heritage on its sleeve — literally. The interface is built around the Ghana flag palette (red `#CE1126`, gold `#FCD116`, green `#006B3F`, black) with a glassmorphism layout, animated brand elements, and locally generated artwork:

| Asset | File | Use |
| --- | --- | --- |
| Favicon | `public/assets/favicon.svg` | Black star on the Ghana flag tricolor |
| Hero banner | `public/assets/hero-banner.svg` | Full-bleed homepage masthead |
| Social / OG image | `public/assets/og-image.png` | Link preview card (1200×630 PNG) |
| App icons | `public/assets/icon-{192,512}.png`, `apple-touch-icon.png` | PWA install + iOS home screen |
| Maskable icons | `public/assets/icon-maskable-{192,512}.png` | Android adaptive icons |
| Category artwork | `public/assets/category-{news,sports,business,technology,entertainment,lifestyle}.svg` | Category section headers & multimedia strips |
| Animated fallback | `services/articleArtwork.ts` | Deterministic SVG artwork when a publisher image is unavailable |

Key modernizations:

- **Live marquee ticker** in the header cycles the latest headlines across the top of every page.
- **Hero banner** on the homepage with a full-bleed featured story and animated stat counters.
- **Glassmorphism cards** (`glass` / `glass-strong`) with backdrop blur, gradient borders, and smooth hover lifts.
- **Category-colored accents** on cards, pills, and widgets — each section has its own hue.
- **Animated SVG artwork** generated locally, keyed by category and headline, so no external image is ever required.
- **Dark mode** that respects the system preference and persists across visits.
- **Responsive design** with a collapsible mobile nav and sticky header.

## Demo sign-in

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@lutterme.gh` | `ADMIN` |
| Reader / writer | Any other email | Any password |

The admin credential is checked locally in memory only; it is never saved. Sign-in redirects automatically:

- Admin → `#/admin` — AutoWire status, manual scan, review queue, bulk approval and applications.
- Writer → `#/writer` — the writer's desk with drafts, submissions, filters and performance views.
- Reader → home page.

A writer account is created by applying via `#/apply-writer` and being approved by an admin, or by signing in with any email beginning with `writer`. Writers can also open their desk from the header or profile menu.

## Run locally

Prerequisites: Node.js 24 or newer and npm (Capacitor CLI 9 requires Node ≥ 24; see `.nvmrc`).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Environment file (optional):

   ```bash
   cp .env.example .env.local
   ```

   The app works without any keys. All live data comes from free, browser-friendly APIs:

   | Feature | Source |
   | --- | --- |
   | Publisher AutoWire | 22 Ghana + 7 world RSS feeds and 11 Bing News RSS discovery queries via RSS2JSON, plus Wikimedia current events |
   | World desk backbone | Wikipedia Current Events via Wikimedia's keyless REST API |
   | Live headline ticker and live news feed | Bing News RSS via RSS2JSON |
   | Weather and forecast | Open-Meteo |
   | Exchange rates | exchangerate-api.com (open endpoint) |
   | Black Stars fixtures and Ghana Premier League table | ESPN |
   | Match scores | ESPN |
   | Ghana radio directory and public streams | Radio Browser (keyless, community-maintained) |
   | Ghana TV channels | Verified broadcaster YouTube channels and the public IPTV-org Ghana playlist |
   | Regulator station counts | National Communications Authority Q2 2026 PDF registers |
   | Summaries | Built-in local brief; optional Gemini upgrade |
   | Artwork fallback | Deterministic animated SVG generated locally, keyed by category and headline |

   The supported environment variables are optional: `VITE_GEMINI_API_KEY` for AI-generated summaries instead of the built-in local brief, `VITE_API_BASE_URL` for the Phase 9 production backend API, and `VITE_VAPID_PUBLIC_KEY` for Phase 9 push notifications. Without the keys, summaries use a local extractive brief and the backend/push layers fall back to local behaviour. Because Vite embeds `VITE_*` values in the browser bundle, only use restricted keys if you add one. Never commit `.env.local`. Responses are cached briefly to stay within the free tiers, and widgets show loading, error and empty states when a source is unavailable.

3. Start the app:

   ```bash
   npm run dev
   ```

4. Quality checks before shipping:

   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

   CI runs the same gates on every push to `main` before deploying to GitHub Pages.

## Publisher AutoWire

AutoWire scans Ghana and world publisher RSS feeds, keyless Bing News discovery queries and Wikimedia's current-events API for every visitor while the app tab is open. It also runs a manual scan from the admin dashboard. Scans repeat every 10 minutes, with short client-side caching and in-flight request deduplication. Individual feed failures are skipped without blocking the rest of the scan; the status strip reports how many sources responded. World outlets configured are BBC World, Al Jazeera, DW World, France 24, UN News, Guardian World and The New York Times World. RSS2JSON's free bridge may rate-limit newly cached feeds, so Wikipedia Current Events via Wikimedia is the dependable World-desk backbone; world reports stay on the World desk, while Ghana feeds keep keyword-based category inference.

New publisher items are **auto-published**, but they are always labelled as publisher syndication and carry:

- the originating outlet's name (`sourceName` / `author`),
- a direct link to the original report (`sourceUrl`), and
- a clear statement that the story is not LUTTERME original reporting.

A small set of hand-curated desk briefs in `curated_briefs.ts` is also shipped with the app. They follow the same credit rule and are added to existing browser libraries once through a versioned migration, without inventing facts, quotes or photos.

Readers never have to leave the app to finish a story. AutoWire stores sanitized publisher markup in `bodyHtml`, and the in-app reader renders it with a safe tag whitelist, animated image fallbacks, adjustable text size, listen-aloud, bookmarking, comments, copy-link and related stories. Ticker, live-feed and headline “Read” actions all open the internal article reader; the original-outlet URL remains available as a copyable secondary attribution, and inline publisher links are kept as references inside the story instead of click-through exits.

The same rule applies across the rest of the product: provider credits, “Advertise”, password help, roadmap/about/privacy/terms/sources and the newsletter now resolve to internal routes or local forms. Live radio and TV streams play in the in-app players; station/stream URLs are copyable rather than opening another site.

Duplicate IDs and normalized headlines are removed before publication, and the number of stored auto-published briefs is capped. The publisher's RSS thumbnail is used when it loads; otherwise the app shows deterministic animated LUTTERME artwork. No photos or headlines are fabricated.

**Important limitation:** this is a browser-only scanner, not a server-side crawler. Discovery only happens while a LUTTERME tab is open and visible. Writer and citizen submissions still require admin review before publication; the auto-publish decision applies only to external publisher imports.

## Live media

The LIVE page loads Ghana radio stations from Radio Browser and TV channels from verified broadcaster YouTube channels plus the public IPTV-org Ghana playlist. Streams are never invented: official channels are labelled as such, public HLS streams are labelled as community sources, and playback failures show a retry plus a direct source link. The page does not claim a channel is on air unless the player is actually receiving it. `hls.js` is loaded only when a community HLS stream is selected.

## Checks

```bash
npx tsc --noEmit
npm run build
```

View the original app in AI Studio: https://ai.studio/apps/2a0b219d-838c-40d9-8d9c-1bf3d3303a66
