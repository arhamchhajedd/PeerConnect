# Code of Conduct — PeerConnect

## 1. Our Pledge

**PeerConnect** is built to create a welcoming, free, safe, and respectful peer-learning ecosystem for college students, contributors, maintainers, and campus communities.

We pledge to make participation in our platform, codebase, issue tracker, pull requests, and campus discussions a harassment-free experience for everyone—regardless of age, academic year, department, college, body size, disability, ethnicity, sex characteristics, gender identity and expression, level of skill or experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

We pledge to act and interact in ways that contribute to an open, welcoming, diverse, inclusive, and healthy campus learning community.

---

## 2. Scope

This Code of Conduct applies to:

- All spaces inside the **PeerConnect GitHub repository** (issues, pull requests, discussions, code reviews, commit messages).
- All user-generated interactions inside **PeerConnect deployments** (profile bios, skill descriptions, swap cover letters, accepted swap chat messages, and 5-star peer reviews).
- Any official campus events, hackathons, or community channels representing PeerConnect.

---

## 3. Our Standards

### 3.1 Positive & Expected Behavior

Examples of behavior that contributes to a constructive campus and open-source environment include:

- **Respecting learners at every level:** Never mocking or belittling a student for struggling with a subject or asking foundational questions.
- **Honoring reciprocal commitments:** Showing up on time for agreed skill swaps, communicating promptly if you need to reschedule, and teaching with patience.
- **Constructive feedback:** Leaving honest, fair, respectful 5-star ratings and reviews focused on the learning experience—never personal attacks.
- **Respecting boundaries & safety filters:** Accepting declined swap requests gracefully and respecting PeerConnect's consent-first, accepted-only messaging model.
- **Collaborative engineering:** Giving empathetic, actionable code reviews and focusing on what is best for the student community and codebase security.

### 3.2 Unacceptable Behavior

Examples of unacceptable behavior include:

- **Harassment & unsolicited contact:** Attempting to circumvent accepted-only chat restrictions, sending abusive cover letters, or pressuring peers for off-platform contact.
- **Spam & abuse:** Creating multiple accounts to bypass the 5 swap requests/day cap, submitting fake reviews, or flooding peers with irrelevant requests.
- **Commercial solicitation:** Using PeerConnect to advertise paid tutoring, coaching services, referral spam, or commercial products (PeerConnect is strictly 100% free).
- **Academic dishonesty:** Requesting or offering to complete graded exams, assignments, or projects on another student's behalf instead of teaching the underlying skill.
- **Privacy violations (doxxing):** Publishing or sharing another student's private information (phone number, address, email, or student ID details) without explicit consent.
- **Discrimination & hate speech:** Using derogatory language, slurs, sexualized comments, or exclusionary behavior based on identity or background.
- **Security exploitation:** Attempting to bypass Row Level Security (RLS), probe private storage buckets (`student-id-cards`), or exploit vulnerabilities instead of reporting them privately via [SECURITY.md](./SECURITY.md).

---

## 4. Technical Enforcement Built Into PeerConnect

Beyond community norms, PeerConnect enforces key safety standards directly in software and PostgreSQL:

| Principle                    | Technical Enforcement                                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Consent-First Messaging**  | `swap_messages` RLS (`0011_swap_messages.sql`) restricts `SELECT`/`INSERT` strictly to participants of `accepted` or `completed` swaps.   |
| **Anti-Spam Rate Cap**       | `create_swap_request` RPC (`0010` + `0014`) enforces a hard 5 requests per rolling 24-hour cap and blocks duplicate active/pending swaps. |
| **Personal Comfort Filters** | `list_campus_peers` RPC (`0009`) enforces each student's `preferred_peer_gender` (`everyone` / `female` / `male`) server-side.            |
| **PII Minimization**         | `get_student_public_profile` RPC (`0012` + `0013`) never exposes email, phone, DOB, address, or ID cards.                                 |
| **Tamper-Resistant Reviews** | `0014_harden_swap_table_writes.sql` revokes direct client table writes on `swap_reviews` and `swap_requests`.                             |

---

## 5. Enforcement Responsibilities & Guidelines

Project maintainers are responsible for clarifying and enforcing these standards and will take fair, proportionate corrective action in response to any behavior deemed inappropriate, threatening, offensive, or harmful.

### 5.1 Enforcement Ladder

1. **Correction:** A private, written warning clarifying why the behavior violated this Code of Conduct (for minor, unintentional infractions).
2. **Warning:** A formal warning with consequences for continued behavior; no further unsolicited interaction with affected parties.
3. **Temporary Ban:** Temporary suspension from repository interactions or campus deployment access for a specified period.
4. **Permanent Ban:** Permanent removal from the repository or platform for severe harassment, privacy violations, hate speech, or repeated violations.

---

## 6. Reporting Incidents

Instances of abusive, harassing, or otherwise unacceptable behavior may be reported to the project maintainer (**Arham Chhajed**, `@arhamchhajedd`) via GitHub private contact or repository security/community channels.

- All complaints will be reviewed and investigated promptly and fairly.
- Maintainers are obligated to respect the privacy and security of the reporter of any incident.
- For security vulnerabilities (rather than conduct issues), please follow [SECURITY.md](./SECURITY.md).

---

## 7. Attribution

This Code of Conduct is adapted from the [Contributor Covenant](https://www.contributor-covenant.org/), version 2.1, tailored specifically for the **PeerConnect** campus peer-learning ecosystem.
