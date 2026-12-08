# Troubleshooting Playbook — PeerConnect

Quick diagnostics and fixes for the most common local development, Supabase, build, and deployment issues.

---

## 1. Supabase Connectivity & Health Check

### Symptom: `GET /api/health/supabase` returns `503 unconfigured`

- **Cause:** `.env.local` is missing or `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are empty.
- **Fix:**
  1. Copy `.env.example` to `.env.local`.
  2. Fill in your **Project URL** and **Publishable Key** from **Supabase Dashboard → Project Settings → API**.
  3. Restart `npm run dev` (Next.js reads `.env.local` on startup).

### Symptom: `GET /api/health/supabase` returns `503 unreachable` or `502 degraded`

- **Cause:** Supabase project is paused (free tier pauses after inactivity), wrong URL, or firewall blocking outbound HTTPS.
- **Fix:** Open Supabase Dashboard and click **Restore project** if paused, then verify `NEXT_PUBLIC_SUPABASE_URL` has no trailing slash.

---

## 2. Database & Migration Errors

### Symptom: Dashboard shows _"Could not load students right now"_ or RPC `PGRST202` error

- **Cause:** One or more migrations in `supabase/migrations/` (`0001`–`0014`) have not been applied in Supabase SQL Editor.
- **Fix:** Run all 14 migrations sequentially (`0001` → `0014`) in **Supabase Dashboard → SQL Editor**. All migrations are idempotent and safe to re-run in order.

### Symptom: Swap request or 5-star review fails with permission denied (`42501`)

- **Cause:** Either `0010` / `0013` RPCs are missing, or the user is not authenticated, or a client tried a direct table write after `0014_harden_swap_table_writes.sql`.
- **Fix:** Ensure `0010`, `0013`, and `0014` are all applied and all swap/review mutations use the Server Actions in `app/swaps/actions.ts`.

### Symptom: Duplicate students appear on `/dashboard`

- **Cause:** Migration `0005_deduplicate_campus_peers_rpc.sql` (or `0007` / `0009`) wasn't applied.
- **Fix:** Run `0005`, `0007`, and `0009` in Supabase SQL Editor. (`lib/skills/normalize-peers.ts` also deduplicates defensively on the server.)

---

## 3. Authentication & Redirect Issues

### Symptom: Email confirmation link redirects to `http://localhost:3000` in production

- **Cause:** `NEXT_PUBLIC_SITE_URL` is not set to your production domain, or Supabase Auth **Redirect URLs** don't include `https://<domain>/auth/callback`.
- **Fix:**
  1. Set `NEXT_PUBLIC_SITE_URL=https://<your-domain>` in Vercel Environment Variables and redeploy.
  2. In **Supabase Dashboard → Authentication → URL Configuration**, update **Site URL** and add `https://<your-domain>/auth/callback`.

### Symptom: Signup says email domain is not allowed

- **Cause:** `ALLOWED_CAMPUS_DOMAINS` in `.env.local` (or Vercel) restricts signups to specific domains.
- **Fix:** Leave `ALLOWED_CAMPUS_DOMAINS=` empty for open testing/demos, or add your test domain to the comma-separated list.

---

## 4. Real-Time Messaging & Storage Issues

### Symptom: Messages save on refresh, but do not appear instantly in real time

- **Cause:** `public.swap_messages` is not enabled in the `supabase_realtime` publication.
- **Fix:** Re-run `supabase/migrations/0011_swap_messages.sql` or enable `swap_messages` under **Supabase Dashboard → Database → Publications → `supabase_realtime`**.

### Symptom: Avatar or Student ID card upload fails with payload/size error

- **Cause:** File exceeds `5 MB` or unsupported MIME type (only JPG, PNG, WebP allowed), or storage bucket policies from `0003` / `0008` are missing.
- **Fix:** Verify file is ≤5 MB JPG/PNG/WebP (`next.config.ts` sets `serverActions.bodySizeLimit: "6mb"`) and ensure `0003` (`student-id-cards`) and `0008` (`avatars`) migrations have been applied.

### Symptom: Remote avatars fail to load with `next/image` hostname error

- **Cause:** Avatar URL host does not match `images.remotePatterns` in `next.config.ts` (`https://*.supabase.co/storage/v1/object/public/**`).
- **Fix:** Confirm your Supabase project uses a standard `*.supabase.co` URL, or add your custom Supabase domain to `images.remotePatterns` and `Content-Security-Policy` `img-src`/`connect-src` in `next.config.ts`.

---

## 5. Windows / Local Build Issues

### Symptom: Windows Smart App Control blocks `@next/swc-win32-x64-msvc`

- **Cause:** Windows 11 Smart App Control can quarantine unsigned native SWC binaries during local `next build`.
- **Fix:** Run builds in WSL2/Linux CI (`.github/workflows/ci.yml`), or adjust Windows Security settings on your development machine.

### Symptom: `npm run test:integration` fails with `ECONNREFUSED`

- **Cause:** The live HTTP integration suite expects a running production server on `TEST_BASE_URL` (default `http://localhost:3105`).
- **Fix:**
  ```bash
  npm run build
  npm run start -- -p 3105
  # In a second terminal:
  TEST_BASE_URL=http://localhost:3105 npm run test:integration
  ```
