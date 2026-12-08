# Privacy Policy — PeerConnect

_Last updated: December 8, 2026_

This Privacy Policy explains what information **PeerConnect** collects, how it is protected, what is visible to other campus students, and your rights as a student user.

---

## 1. Core Privacy Commitment

PeerConnect is a **free, campus-only peer skill-swapping platform**. We do **not** sell student data, run third-party advertising trackers, or expose your private personal details to other users.

---

## 2. Information We Collect

### 2.1 Account & Authentication Data

- **Email address & hashed password** — managed securely by **Supabase Auth**. PeerConnect never stores plaintext passwords in application tables.
- **Session cookies** — HTTP session tokens refreshed by `proxy.ts` to keep you signed in securely.

### 2.2 Student Profile & Campus Data (Onboarding)

- **Private personal details:** First name, last name, gender, date of birth, phone number, and structured address (street address, city, state, pincode).
- **Campus profile details:** Display name, college/campus name, department, academic year, bio, pastel banner theme, and optional cropped profile avatar.
- **Campus verification photo:** Optional student ID card image (JPG, PNG, or WebP, ≤5 MB) uploaded during Step 2 of onboarding.

### 2.3 Platform Activity Data

- **Skills:** Skills you teach and skills you want to learn, along with inferred categories.
- **Swap Requests:** Offered/requested skills, optional cover letter (`≤600` characters), status, and timestamps.
- **Messages:** Real-time chat messages exchanged strictly within `accepted` or `completed` swaps.
- **Reviews:** 1–5 star ratings and short written reviews submitted upon swap completion.

---

## 3. What Other Students Can vs. Cannot See

| Data Category                                               | Visible to Other Logged-In Students? | Enforcement Mechanism                                                             |
| ----------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| Display name, campus, department, year, bio, avatar, banner | **Yes**                              | `list_campus_peers` & `get_student_public_profile` RPCs                           |
| Skills taught & learned                                     | **Yes**                              | `list_campus_peers` & `get_student_public_profile` RPCs                           |
| Average star rating, review count, written reviews          | **Yes**                              | `get_student_public_profile` RPC (`0013`)                                         |
| Email address                                               | **Never**                            | Stored only in `auth.users`; excluded from all public RPCs                        |
| Phone number & Date of Birth                                | **Never**                            | Owner-only RLS on `profiles`; excluded from all public RPCs                       |
| Street address, city, state, pincode                        | **Never**                            | Owner-only RLS on `profiles`; excluded from all public RPCs                       |
| Uploaded Student ID Card                                    | **Never**                            | Private `student-id-cards` bucket (`public = false`) with owner-only Storage RLS  |
| Swap chat messages                                          | **Only your accepted swap partner**  | `swap_messages` RLS (`0011`) requires participant + `accepted`/`completed` status |

---

## 4. How We Protect Your Data

- **PostgreSQL Row Level Security (RLS):** Enabled on every table in `public`.
- **RPC-Only Writes (`0014`):** Direct client writes to `swap_requests` and `swap_reviews` are revoked to prevent tampering.
- **Transport & Browser Security:** Enforced via HTTPS (`Strict-Transport-Security`), `Content-Security-Policy`, `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`.
- **No Third-Party Ad Trackers:** Zero advertising pixels, third-party analytics beacons, or cross-site tracking scripts.

---

## 5. Data Retention & Control

- You can **edit your profile details, skills, banner, or gender safety preference** at any time on `/profile` and `/dashboard`.
- You can **replace or remove your profile avatar** at any time via the Avatar Editor on `/profile`.
- Account deletion cascades through `profiles` and associated records via `ON DELETE CASCADE` foreign keys in PostgreSQL.

---

## 6. Eligibility & Minimum Age

PeerConnect is intended for college and university students. Onboarding enforces a minimum age check (`13+` years) in `lib/validation/onboarding.ts`.

---

## 7. Contact

For privacy questions or data deletion requests on a deployment, contact the project maintainer (**Arham Chhajed**, `@arhamchhajedd`) via GitHub.
