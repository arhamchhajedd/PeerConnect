# SEO, AEO, GEO & Performance Guide — PeerConnect

This document details how **PeerConnect** implements Search Engine Optimization (SEO), Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), and web performance best practices on Next.js 16.

---

## 1. SEO, AEO & GEO Implementation

### 1.1 Global & Per-Route Metadata (`app/layout.tsx`)

- **`metadataBase`:** Configured from `getSiteUrl()` (`NEXT_PUBLIC_SITE_URL`, defaulting to `http://localhost:3000` in development).
- **Title Template:** `default: "PeerConnect — Campus-Only Peer Skill Swapping"`, `template: "%s | PeerConnect"`.
- **Canonical URLs:** `alternates: { canonical: "/" }` on public pages.
- **Open Graph & Twitter Cards:**
  - Complete `openGraph` (`type: "website"`, `siteName`, `title`, `description`, `url`) and `twitter` (`card: "summary_large_image"`).
  - Dynamic `1200×630` PNG social preview card generated via `next/og` in `app/opengraph-image.tsx` and re-exported in `app/twitter-image.tsx` (verified `HTTP 200`, `image/png`, `79.8 KB`).

### 1.2 Crawl Control (`app/robots.ts` & `app/sitemap.ts`)

- **`/robots.txt`:**
  - Explicitly allows public crawlable pages: `/`, `/login`, `/signup`.
  - Explicitly disallows all private/authenticated and API routes: `/dashboard`, `/onboarding`, `/profile`, `/swaps`, `/messages`, `/students`, `/api/`, `/auth/`.
  - Links directly to `${siteUrl}/sitemap.xml`.
- **`/sitemap.xml`:**
  - Publishes canonical public routes (`/`, `/login`, `/signup`) with change frequency and priority metadata.

### 1.3 AEO & GEO Structured Data (`app/page.tsx`)

- Embeds sanitized Schema.org JSON-LD (`<script type="application/ld+json">` with `<` escaped as `\u003c`) containing:
  - `@type: "WebApplication"` — authoritative product entity, free pricing (`price: "0"`), and campus audience description.
  - `@type: "FAQPage"` — structured Q&A pairs answering common student questions (how swapping works, whether it is free, how safety works, and campus verification).
- Clear semantic headings (`h1` → `h2` → `h3`) and concise, factual product copy with zero keyword stuffing or hidden text.

---

## 2. Performance & Bundle Architecture

### 2.1 Server-First Rendering (Next.js 16 App Router)

- Every page (`app/*/page.tsx`) is an async **Server Component** that performs initial authentication and Supabase queries on the server before streaming HTML to the browser.
- Interactive client islands (`"use client"`) are scoped to stateful workspaces (`PeerDiscoveryBoard`, `SwapsBoard`, `MessagesWorkspace`, `ProfileView`, `OnboardingWizard`).

### 2.2 Font & Asset Optimization

- **Self-Hosted Fonts (`next/font/google`):** `Plus Jakarta Sans` and `Geist Mono` are downloaded at build time and served from `/_next/static/media/*.woff2` with `display: "swap"` — eliminating external Google Fonts round trips and preventing FOIT/CLS.
- **Image Optimization (`next/image`):**
  - `next.config.ts` whitelists Supabase public storage (`https://*.supabase.co/storage/v1/object/public/**`).
  - All remote avatar surfaces (`DashboardHeader`, `PeerDiscoveryBoard`, `SwapsBoard`, `MessagesWorkspace`, `ProfileView`, `PublicProfileView`) use `<Image>` with explicit `width` and `height` to prevent Cumulative Layout Shift (CLS) and enable automatic WebP/AVIF resizing.
  - Local `blob:`/`data:` cropper & ID card previews remain raw `<img>` tags where canvas/client object URLs require direct DOM access.
- **Client-Side Avatar Compression:** `AvatarEditorModal` exports cropped avatars at a bounded `512×512` resolution on `<canvas>` before upload, keeping storage and download sizes small.

### 2.3 Database Query & Pagination Efficiency

- **No N+1 Queries:** Peer discovery (`list_campus_peers`) and public profiles (`get_student_public_profile`) aggregate skills and reviews in single Postgres RPC calls instead of per-card queries.
- **Paginated Peer Feed:** `/api/peers` enforces `limit` (`1..20`, default `10`) and `offset` pagination with infinite scroll on `/dashboard`.
- **Indexed Lookups:** All foreign keys, `(user_id, lower(skill_name), skill_type)`, swap participant queries, and `(swap_id, created_at)` message ordering are backed by Postgres indexes.

### 2.4 Build Metrics (Verified)

- **Turbopack Production Compile:** `~1.9s` (`next build`, Next.js `16.5.1`).
- **Static & Dynamic Routes:** 18 routes compiled cleanly with 0 warnings.
- **Total Static Client Chunks Across All Routes:** `~1.17 MB` uncompressed across all lazy/route-split chunks (individual routes load only their required subset).
- **CSP Verification:** Live Chrome DevTools audit confirmed `0` blocked resources and `0` console errors across `/`, `/login`, `/dashboard`, `/messages`, `/profile`, and `/non-existent-404-check`.

---

## 3. Running Lighthouse After Deployment

Once deployed to a public HTTPS URL (e.g., Vercel), run Lighthouse in Chrome DevTools or via CLI:

```bash
npx lighthouse https://<your-live-domain> --view
```

Target thresholds: **Performance ≥ 90**, **Accessibility ≥ 95**, **Best Practices ≥ 95**, **SEO ≥ 95**.
