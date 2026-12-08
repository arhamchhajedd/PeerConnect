# API, Server Actions & RPC Reference — PeerConnect

PeerConnect exposes REST Route Handlers under `app/api/`, Next.js Server Actions under `app/*/actions.ts`, and PostgreSQL RPC functions in `supabase/migrations/`.

---

## 1. HTTP Route Handlers

### 1.1 `GET /api/health/supabase`

Live health probe checking whether the configured Supabase project's Auth service is reachable (5-second timeout, `cache: "no-store"`).

- **Authentication:** Public (no auth required).
- **Responses:**
  - `200 OK`:
    ```json
    {
      "status": "ok",
      "service": "supabase",
      "checkedAt": "2026-12-07T18:40:00.000Z"
    }
    ```
  - `503 Service Unavailable`: `{ "status": "unconfigured" | "unreachable", "message": "..." }`
  - `502 Bad Gateway`: `{ "status": "degraded", "message": "...", "upstreamStatus": 500 }`

---

### 1.2 `GET /api/peers`

Paginated peer discovery endpoint backing infinite scroll on `/dashboard`.

- **Authentication:** Required (`supabase.auth.getUser()`). Unauthenticated requests receive `401`.
- **Query Parameters:**
  | Param      | Type              | Default | Allowed Values                                                                                                                                                               |
  | ---------- | ----------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `type`     | string (required) | —       | `teach` \| `learn`                                                                                                                                                           |
  | `category` | string            | `All`   | `All` or valid skill category (`Coding & Tech`, `Languages`, `Math & Science`, `Design & Creative`, `Business & Finance`, `Music & Arts`, `Communication & Career`, `Other`) |
  | `scope`    | string            | `all`   | `all` \| `campus`                                                                                                                                                            |
  | `offset`   | integer           | `0`     | `>= 0`                                                                                                                                                                       |
  | `limit`    | integer           | `10`    | `1..20`                                                                                                                                                                      |
- **Responses:**
  - `200 OK`:
    ```json
    {
      "items": [
        {
          "user_id": "uuid",
          "display_name": "Student Name",
          "campus_name": "Campus Name",
          "department": "Computer Science",
          "academic_year": 3,
          "bio": "...",
          "avatar_url": "https://...supabase.co/storage/v1/object/public/avatars/...",
          "skills": [
            {
              "id": "uuid",
              "skill_name": "Python",
              "category": "Coding & Tech",
              "proficiency_level": "advanced"
            }
          ]
        }
      ],
      "hasMore": true,
      "nextOffset": 10
    }
    ```
  - `400 Bad Request`: `{ "error": "Invalid type parameter. Expected 'teach' or 'learn'." }`
  - `401 Unauthorized`: `{ "error": "Authentication required." }`
  - `500 Internal Server Error`: `{ "error": "Could not load students right now. Please try again." }` _(internal error logged server-side only)_

---

### 1.3 `GET /api/swaps/[id]/messages`

Fetches chronological message history for an accepted or completed swap conversation.

- **Authentication:** Required (`401` if unauthenticated).
- **Allowed Methods:** `GET` only (`POST` returns `405 Method Not Allowed`; sending messages uses `sendSwapMessageAction`).
- **Path Parameter:** `id` — UUID of the `swap_requests` row.
- **Validation & Security:**
  - Validates UUID format (`400` if invalid).
  - RLS on `swap_messages` ensures only swap participants of an `accepted` or `completed` swap can read messages.
- **Responses:**
  - `200 OK`: `{ "messages": [{ "id": "uuid", "swap_id": "uuid", "sender_id": "uuid", "content": "...", "created_at": "iso" }] }`
  - `400 Bad Request`: `{ "error": "Invalid swap ID." }`
  - `401 Unauthorized`: `{ "error": "Authentication required." }`

---

### 1.4 `GET /auth/callback`

Handles Supabase PKCE auth code exchange (`?code=...&next=...`).

- Sanitizes `next` via `sanitizeRedirectPath` (blocks `//evil.com`, `https://...`, and non-relative paths).
- Missing or invalid code redirects cleanly (`307`/`302`) to `/login?error=...`.

---

## 2. Server Actions

All Server Actions validate inputs server-side, verify identity via `supabase.auth.getUser()`, return structured `{ status, message, fieldErrors? }` objects, and call `revalidatePath()` for affected routes.

| Module                      | Action                                      | Purpose                                                                                                      |
| --------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `app/auth/actions.ts`       | `signInAction`                              | Authenticates via email/password, redirects to `/onboarding` if incomplete else sanitized `next`             |
| `app/auth/actions.ts`       | `signUpAction`                              | Validates password strength & optional `ALLOWED_CAMPUS_DOMAINS`, registers user with PKCE email redirect     |
| `app/auth/actions.ts`       | `signOutAction`                             | Signs out session and redirects to `/login`                                                                  |
| `app/onboarding/actions.ts` | `savePersonalDetailsAction`                 | Validates & saves name, gender, DOB (13+), phone, structured address (state, city, pincode)                  |
| `app/onboarding/actions.ts` | `saveCollegeDetailsAction`                  | Validates & saves campus, department, year, bio, and uploads private student ID card (`≤5 MB`, JPG/PNG/WebP) |
| `app/onboarding/actions.ts` | `addSkillAction` / `removeSkillAction`      | Adds/removes a `teach` or `learn` skill with auto-inferred category                                          |
| `app/onboarding/actions.ts` | `completeOnboardingAction`                  | Marks `onboarding_completed = true` once ≥1 teach and ≥1 learn skill exist                                   |
| `app/dashboard/actions.ts`  | `updatePeerGenderPreferenceAction`          | Updates `preferred_peer_gender` (`everyone` \| `female` \| `male`)                                           |
| `app/profile/actions.ts`    | `updateProfileDetailsAction`                | Updates personal/college profile details                                                                     |
| `app/profile/actions.ts`    | `updateBannerThemeAction`                   | Updates validated pastel banner theme                                                                        |
| `app/profile/actions.ts`    | `uploadAvatarAction` / `removeAvatarAction` | Uploads cropped avatar (`≤5 MB`, JPG/PNG/WebP) to `avatars` bucket or removes it                             |
| `app/swaps/actions.ts`      | `createSwapRequestAction`                   | Calls `create_swap_request` RPC (strict multi-select skills + ≤600-char cover letter + 5/day cap)            |
| `app/swaps/actions.ts`      | `respondToSwapAction`                       | Calls `respond_to_swap_request` RPC (`accept` \| `decline` \| `cancel`)                                      |
| `app/swaps/actions.ts`      | `completeSwapWithReviewAction`              | Calls `complete_swap_with_review` RPC (1–5 star rating + optional review comment)                            |
| `app/swaps/actions.ts`      | `sendSwapMessageAction`                     | Validates message (1–1000 chars) and inserts into `swap_messages` (RLS-gated to accepted/completed swaps)    |

---

## 3. PostgreSQL RPC Contracts

| RPC Function                                                                              | Security           | Purpose                                                                                                                      |
| ----------------------------------------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `list_campus_peers(p_skill_type, p_category, p_limit, p_offset, p_scope)`                 | `SECURITY DEFINER` | Returns deduplicated peers matching skill type, category, campus scope, and caller's `preferred_peer_gender`, excluding self |
| `get_student_public_profile(p_student_id)`                                                | `SECURITY DEFINER` | Returns campus-safe public profile, skills, `avg_rating`, `review_count`, and recent reviews (zero PII)                      |
| `create_swap_request(p_recipient_id, p_offered_skill, p_requested_skill, p_cover_letter)` | `SECURITY DEFINER` | Validates participants, enforces 5 requests/24h cap & active/pending limits, creates `pending` swap                          |
| `respond_to_swap_request(p_swap_id, p_action)`                                            | `SECURITY DEFINER` | Transitions `pending` swap to `accepted`, `declined`, or `cancelled` based on participant role                               |
| `complete_swap_with_review(p_swap_id, p_rating, p_comment)`                               | `SECURITY DEFINER` | Marks `accepted` swap `completed` and inserts/validates a 1–5 star review for the peer                                       |
