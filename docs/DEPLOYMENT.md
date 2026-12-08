# Deployment Guide — PeerConnect

This guide covers deploying **PeerConnect** to production using **Vercel** (Next.js 16 App Router) and **Supabase** (Auth, Postgres, Realtime, Storage).

---

## 1. Prerequisites

- GitHub repository pushed cleanly on `main` (`https://github.com/arhamchhajedd/PeerConnect`).
- A production [Supabase](https://supabase.com/) project.
- A [Vercel](https://vercel.com/) account connected to GitHub.

---

## 2. Step 1 — Configure Supabase Production Database

1. Open **Supabase Dashboard → SQL Editor**.
2. Apply every migration in `supabase/migrations/` in exact numerical order (`0001` through `0014`):
   - `0001_initial_profiles.sql` → `0014_harden_swap_table_writes.sql`
3. Verify the two Storage buckets exist under **Storage**:
   - `avatars` (`Public: ON`)
   - `student-id-cards` (`Public: OFF` — strictly private)
4. Verify Realtime is enabled for `public.swap_messages` under **Database → Publications → `supabase_realtime`** (created automatically by `0011_swap_messages.sql`).
5. Copy your project's **Project URL** and **Publishable Key** from **Project Settings → API**.

---

## 3. Step 2 — Deploy on Vercel

1. In Vercel, click **Add New → Project** and import `arhamchhajedd/PeerConnect` (branch: `main`).
2. Framework preset: **Next.js** (auto-detected).
   - Build Command: `npm run build`
   - Install Command: `npm ci`
   - Node.js Version: `22.x`
3. Add the following **Environment Variables** in Vercel Project Settings:

| Variable                               | Value                                                                            | Scope               |
| -------------------------------------- | -------------------------------------------------------------------------------- | ------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | `https://<your-project-ref>.supabase.co`                                         | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...`                                                             | Production, Preview |
| `NEXT_PUBLIC_SITE_URL`                 | `https://<your-vercel-domain>.vercel.app`                                        | Production          |
| `ALLOWED_CAMPUS_DOMAINS`               | _(optional — leave empty for open hackathon demo, or set e.g. `university.edu`)_ | Production          |

> **Never** add a `SUPABASE_SERVICE_ROLE_KEY` or secret key to `NEXT_PUBLIC_*` variables.

4. Click **Deploy**.

---

## 4. Step 3 — Update Supabase Auth Redirect URLs

Once Vercel assigns your live URL (e.g., `https://peerconnect.vercel.app`):

1. Open **Supabase Dashboard → Authentication → URL Configuration**.
2. Set **Site URL** to `https://<your-vercel-domain>.vercel.app`.
3. Add **Redirect URLs**:
   - `https://<your-vercel-domain>.vercel.app/auth/callback`
   - `http://localhost:3000/auth/callback` (keep for local development)

---

## 5. Step 4 — Post-Deployment Smoke Test Checklist

Run these checks against your live URL (`https://<domain>`):

1. **Health check:** `GET https://<domain>/api/health/supabase` → returns `200 OK` with `{"status":"ok","service":"supabase"}`.
2. **SEO & OG card:**
   - `GET https://<domain>/robots.txt` → disallows `/dashboard`, `/onboarding`, `/profile`, `/swaps`, `/messages`, `/students`.
   - `GET https://<domain>/sitemap.xml` → lists your production `https://<domain>` URLs.
   - `GET https://<domain>/opengraph-image` → returns `200 OK` (`image/png`).
3. **Security headers:** Inspect response headers on `/` to confirm `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
4. **Auth guards:** Opening `/dashboard`, `/swaps`, or `/messages` while logged out redirects to `/login?next=...`.
5. **End-to-end live test:** Sign up with 2 accounts, complete onboarding, send a swap request, accept it, send realtime messages, complete the swap with a 5-star review, and verify the review appears on `/students/[id]`.
6. **Live HTTP integration suite against production:**
   ```bash
   TEST_BASE_URL=https://<your-vercel-domain>.vercel.app npm run test:integration
   ```

---

## 6. Troubleshooting

- **`/api/health/supabase` returns `503`:** Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set in Vercel and redeploy.
- **Email confirmation links redirect to `localhost:3000`:** Set `NEXT_PUBLIC_SITE_URL` in Vercel AND update **Site URL** + **Redirect URLs** in Supabase Auth settings.
- **Swap request or review fails with permission error:** Ensure migrations `0010`–`0014` were all executed in order in Supabase SQL Editor.
