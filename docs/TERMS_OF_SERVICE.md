# Terms of Service — PeerConnect

_Last updated: December 8, 2026_

By creating an account or using **PeerConnect**, you agree to these Terms of Service and our [Code of Conduct](../CODE_OF_CONDUCT.md).

---

## 1. Purpose of the Platform

**PeerConnect** is a free, peer-to-peer campus skill-swapping platform built so college students can teach what they are strong at and learn what they need help with—without paid tutors.

---

## 2. Eligibility & Account Integrity

- You must provide accurate personal, academic, and skill information during onboarding.
- You must meet the minimum age requirement (`13+` years) enforced at onboarding and be a student or authorized campus community member.
- You are responsible for keeping your login credentials confidential and for all activity under your account.
- Creating duplicate or fake accounts to bypass the **5 swap requests/day limit**, manipulate reviews, or circumvent safety filters is prohibited.

---

## 3. Strictly Free — No Paid Tutoring or Solicitation

- All skill exchanges on PeerConnect are **100% free and reciprocal**.
- You may **not** charge money, demand tips, advertise commercial coaching services, or solicit payments through profile bios, cover letters, or swap chat messages.

---

## 4. Acceptable Use & Academic Integrity

When using PeerConnect, you agree to:

- **Teach and learn honestly:** Use PeerConnect for mentoring, concept walkthroughs, practice sessions, and study guidance—**never** for contract cheating, plagiarism, or taking exams on another student's behalf.
- **Respect consent & boundaries:** Only message peers through accepted swaps, respect declined requests, and keep all communication respectful.
- **Leave honest reviews:** Submit truthful 1–5 star ratings and constructive reviews based on real completed swaps.
- **Respect platform security:** Do not attempt to bypass Row Level Security (RLS), scrape student data, automate spam requests, or probe storage buckets.

---

## 5. User-Generated Content

- You retain ownership of the text and images you upload (bio, skills, cover letters, chat messages, reviews, avatar, and student ID card).
- By posting public campus profile information, skills, and swap reviews, you grant PeerConnect permission to display that non-PII content to authenticated campus peers for skill matching and trust scoring.
- You must only upload images (avatars and student ID cards) that you have the right to use and that do not contain offensive or unlawful content.

---

## 6. Platform Limits & Enforcement

PeerConnect enforces fair-use rules automatically in PostgreSQL:

- **5 swap requests per rolling 24 hours** per student.
- **Accepted-only messaging** (`swap_messages` RLS).
- **One review per participant per completed swap** (`UNIQUE (swap_id, reviewer_id)`).

Accounts that violate these Terms or the [Code of Conduct](../CODE_OF_CONDUCT.md) may have content removed or access suspended.

---

## 7. Disclaimer of Warranties & Limitation of Liability

- PeerConnect is provided **"AS IS"** and **"AS AVAILABLE"** as an open-source hackathon & campus community project without warranties of any kind.
- PeerConnect facilitates introductions between students but does not guarantee learning outcomes, academic grades, or off-platform conduct. Students are encouraged to meet in safe, public campus spaces (such as college libraries or study halls) or use verified online study rooms.

---

## 8. Open-Source License

The PeerConnect source code is licensed under the **MIT License** — see [LICENSE](../LICENSE).
