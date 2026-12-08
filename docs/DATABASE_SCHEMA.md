# Database Schema & Migrations — PeerConnect

All SQL definitions live sequentially in `supabase/migrations/` and are synchronized with `types/database.ts`. Every migration is written to be idempotent and applied manually in order inside the **Supabase SQL Editor**.

---

## 1. Migration Sequence (`0001` → `0014`)

| #      | Migration File                                | Purpose                                                                                                                                                                                                      |
| ------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `0001` | `0001_initial_profiles.sql`                   | Creates `profiles` table, auth trigger to auto-create profile on signup, `updated_at` trigger, and owner-only RLS policies                                                                                   |
| `0002` | `0002_onboarding_and_skills.sql`              | Adds onboarding columns to `profiles`, creates `user_skills` (`teach` / `learn`), unique constraints, indexes, and RLS                                                                                       |
| `0003` | `0003_structured_address_dob_and_id_card.sql` | Adds DOB, phone, structured address (`street_address`, `city`, `state`, `pincode`), `student_id_card_path`, and private `student-id-cards` storage bucket + owner-only storage RLS                           |
| `0004` | `0004_skill_categories_and_peer_feed.sql`     | Adds `category` to `user_skills` and initial `list_campus_peers` RPC                                                                                                                                         |
| `0005` | `0005_deduplicate_campus_peers_rpc.sql`       | Updates `list_campus_peers` to return one deduplicated row per student with aggregated skills JSON                                                                                                           |
| `0006` | `0006_profile_banner_theme.sql`               | Adds `banner_theme` column with allowed theme `CHECK` constraint                                                                                                                                             |
| `0007` | `0007_peer_feed_scope_and_self_guard.sql`     | Adds `p_scope` (`campus` / `all`) parameter and explicit self-exclusion guard to `list_campus_peers`                                                                                                         |
| `0008` | `0008_profile_avatars.sql`                    | Adds `avatar_url` to `profiles`, creates public `avatars` storage bucket with owner-only write policies, updates peer RPC to include `avatar_url`                                                            |
| `0009` | `0009_gender_and_peer_preferences.sql`        | Adds `gender` and `preferred_peer_gender` (`everyone` / `female` / `male`) to `profiles` and enforces preference filtering inside `list_campus_peers`                                                        |
| `0010` | `0010_swap_requests_and_limits.sql`           | Creates `swap_requests` table (`offered_skill`, `requested_skill`, `cover_letter`, `status`), indexes, RLS, and `create_swap_request` / `respond_to_swap_request` RPCs with 5/24h cap                        |
| `0011` | `0011_swap_messages.sql`                      | Creates `swap_messages` table, accepted/completed-only RLS policies, indexes, and adds table to `supabase_realtime` publication                                                                              |
| `0012` | `0012_student_public_profile_rpc.sql`         | Creates `get_student_public_profile(p_student_id)` RPC returning non-PII campus profile + skills                                                                                                             |
| `0013` | `0013_swap_reviews_and_ratings.sql`           | Creates `swap_reviews` table (1–5 star `CHECK`, unique per `(swap_id, reviewer_id)`), `complete_swap_with_review` RPC, and extends `get_student_public_profile` with average rating, count, and reviews list |
| `0014` | `0014_harden_swap_table_writes.sql`           | Revokes direct `INSERT`, `UPDATE`, `DELETE` on `swap_requests` and `swap_reviews` from `anon` and `authenticated`, enforcing RPC-only writes                                                                 |

---

## 2. Core Tables & Constraints

### `public.profiles`

- **Primary Key:** `id uuid REFERENCES auth.users(id) ON DELETE CASCADE`
- **Key Constraints:** `gender IN ('female', 'male', 'non_binary', 'prefer_not_to_say')`, `preferred_peer_gender IN ('everyone', 'female', 'male')`, `academic_year BETWEEN 1 AND 8`, validated `banner_theme`.
- **RLS:** Authenticated users can `SELECT` / `UPDATE` only their own row (`auth.uid() = id`). Other users' non-PII data is accessed strictly via `list_campus_peers` and `get_student_public_profile`.

### `public.user_skills`

- **Columns:** `id`, `user_id`, `skill_name`, `skill_type` (`teach` | `learn`), `category`, `proficiency_level`.
- **Key Constraints:** Unique normalized `(user_id, lower(skill_name), skill_type)`.
- **RLS:** Owner-only write (`auth.uid() = user_id`), authenticated read for matching.

### `public.swap_requests`

- **Columns:** `id`, `requester_id`, `recipient_id`, `offered_skill`, `requested_skill`, `cover_letter` (`<= 600` chars), `status` (`pending` | `accepted` | `declined` | `cancelled` | `completed`), timestamps.
- **Key Constraints:** `requester_id <> recipient_id`, status `CHECK`, partial unique index preventing duplicate active/pending swaps between the same pair.
- **RLS & Privileges:** Participants can `SELECT` their own swaps; direct `INSERT`/`UPDATE`/`DELETE` revoked (`0014`) — mutations allowed exclusively through `create_swap_request`, `respond_to_swap_request`, and `complete_swap_with_review`.

### `public.swap_messages`

- **Columns:** `id`, `swap_id`, `sender_id`, `content` (`1..1000` chars), `created_at`.
- **RLS:** `SELECT` and `INSERT` allowed **only** if `auth.uid()` is `requester_id` or `recipient_id` of `swap_id` AND `swap_requests.status IN ('accepted', 'completed')`.
- **Realtime:** Enabled in `supabase_realtime` publication.

### `public.swap_reviews`

- **Columns:** `id`, `swap_id`, `reviewer_id`, `reviewee_id`, `rating` (`1..5`), `comment` (`<= 500` chars), `created_at`.
- **Key Constraints:** `UNIQUE (swap_id, reviewer_id)`, `reviewer_id <> reviewee_id`, `rating BETWEEN 1 AND 5`.
- **RLS & Privileges:** Authenticated read for reviews; direct writes revoked (`0014`) — inserts allowed exclusively through `complete_swap_with_review`.

---

## 3. Storage Buckets

| Bucket             | Public           | Max Size & MIME                                  | Access Policy                                                      |
| ------------------ | ---------------- | ------------------------------------------------ | ------------------------------------------------------------------ |
| `avatars`          | Yes (read)       | `5 MB` (`image/jpeg`, `image/png`, `image/webp`) | Public read; authenticated owner-only write under `${auth.uid()}/` |
| `student-id-cards` | **No (private)** | `5 MB` (`image/jpeg`, `image/png`, `image/webp`) | Authenticated owner-only read & write under `${auth.uid()}/`       |
