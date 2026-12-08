# Testing Strategy & Verification — PeerConnect

PeerConnect uses a layered verification pipeline combining **unit tests**, **live HTTP integration & security boundary tests**, **static type/lint analysis**, **production build verification**, **live browser CSP auditing**, and **GitHub Actions CI**.

---

## 1. Test Suites & Commands

| Command                    | Scope                                                                                              | Current Status                       |
| -------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `npm test`                 | Unit tests (`tests/unit/*.test.ts`) using Node's native `node --test`                              | **15 / 15 passed** (3 suites)        |
| `npm run test:coverage`    | Unit tests with V8 line/branch/function coverage (`--experimental-test-coverage`)                  | **90.17% line**, **87.50% function** |
| `npm run test:integration` | Live HTTP integration, SEO, auth guards & API boundaries (`tests/integration/http-routes.test.ts`) | **18 / 18 passed** (3 suites)        |
| `npx tsc --noEmit`         | Strict TypeScript 5 typechecking                                                                   | **0 errors**                         |
| `npm run lint`             | ESLint 10 + `eslint-config-next`                                                                   | **0 errors, 0 warnings**             |
| `npm run build`            | Next.js 16 Turbopack production build (all 18 routes)                                              | **Passed**                           |

---

## 2. Unit Test Coverage (`tests/unit/`)

### `tests/unit/auth-validation.test.ts` (5 tests)

- Login credential validation and email normalization.
- Rejection of malformed emails and empty passwords.
- Signup password strength and confirmation matching.
- Enforcement of `ALLOWED_CAMPUS_DOMAINS` when configured.
- Open-redirect blocking in `sanitizeRedirectPath` (`//evil.com`, `https://...`, protocol-relative payloads).

### `tests/unit/onboarding-validation.test.ts` (5 tests)

- Personal details validation (name, gender, DOB, phone, Indian state, pincode, street address).
- Underage DOB rejection (<13 years) and missing gender rejection.
- College details and academic year bounds (`1..8`).
- Student ID card MIME (`image/jpeg`, `image/png`, `image/webp`) and `5 MB` size enforcement.
- Skill input validation (`teach` / `learn`, length, empty checks).

### `tests/unit/swaps-and-peers.test.ts` (5 tests)

- Swap request validation and 600-character cover letter limit.
- Postgres RPC error code mapping without leaking internal SQL details.
- Rolling 24-hour daily cap (5/day), pending, and active swap limit computation.
- Peer deduplication by `user_id` and defensive self-exclusion (`normalizeCampusPeers`).
- Skill category inference, banner theme validation, and hydration-safe date formatting (`formatShortDate`).

---

## 3. Live HTTP Integration & Security Tests (`tests/integration/http-routes.test.ts`)

Run against a live production server:

```bash
npm run build
npm run start -- -p 3105
# In another terminal:
TEST_BASE_URL=http://localhost:3105 npm run test:integration
```

**18 assertions across 3 suites:**

1. **Public Pages & SEO Routes (5 tests):**
   - `GET /` (`200`, brand copy, `application/ld+json`, `FAQPage`)
   - `GET /login` (`200`), `GET /signup` (`200`)
   - `GET /robots.txt` (`200`, verifies `Disallow` for `/dashboard`, `/onboarding`, `/profile`, `/swaps`, `/messages`, `/students`, `/api/`, `/auth/`)
   - `GET /sitemap.xml` (`200`, `<urlset>`, `/login`, `/signup`)
2. **Protected Route Auth Guards (8 tests):**
   - Unauthenticated `GET` to `/dashboard`, `/onboarding`, `/profile`, `/swaps`, `/messages`, `/students/[id]`, `/swaps/[id]`, and `/auth/callback` (no code) all redirect (`307`/`302`) to `/login`.
3. **API Security Boundaries, 404 & Health (5 tests):**
   - `GET /api/peers?type=teach` → `401 Unauthorized`
   - `GET /api/swaps/[id]/messages` → `401 Unauthorized`
   - `POST /api/swaps/[id]/messages` → `405 Method Not Allowed`
   - `GET /non-existent-route-probe` → `404 Not Found` (renders custom `app/not-found.tsx`)
   - `GET /api/health/supabase` → `200 OK` (`{"status":"ok","service":"supabase"}`)

---

## 4. Browser CSP & Asset Verification

Verified live in Chrome DevTools against `next start`:

- **0 Content-Security-Policy violations** across `/`, `/login`, `/dashboard`, `/messages`, `/profile`, and `/non-existent-404-check`.
- Self-hosted Google Fonts (`Plus Jakarta Sans`, `Geist Mono`), Tailwind CSS chunks, JSON-LD, `/opengraph-image` (`200 image/png`), and `/twitter-image` (`200 image/png`) all load without console errors.

---

## 5. Continuous Integration (`.github/workflows/ci.yml`)

Runs automatically on every `push` and `pull_request` to `main` on `ubuntu-latest` with Node.js `22`:

1. `npm ci`
2. `npm run lint`
3. `npx tsc --noEmit`
4. `npm test`
5. `npm run build` (using safe dummy `NEXT_PUBLIC_*` build-time env values)

---

## 6. Future Testing Roadmap

- **Authenticated Multi-User E2E (Playwright):** Automate two-student signup → onboarding → peer search → swap request → accept → realtime chat → complete + 5-star review in a staging Supabase project.
- **pgTAP / SQL RLS Tests:** Automated Postgres-level assertions verifying `0014` write revocations and cross-user isolation.
