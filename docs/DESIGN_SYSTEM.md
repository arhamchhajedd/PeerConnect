# Design System — PeerConnect

PeerConnect uses a cohesive **Gen-Z EdTech Outlined Sticker + Pastel Color-Block** visual language designed to feel warm, energetic, tactile, and accessible—without visual clutter.

---

## 1. Design Principles

1. **Tactile Clarity:** Crisp `2px`–`2.5px` ink outlines (`#141414`) with crisp hard offset shadows (`3px 3px 0 #141414` / `5px 5px 0 #141414`) create clear visual hierarchy without muddy drop shadows.
2. **Warm Academic Canvas:** A soft warm cream background (`#fbf6f2`) paired with pure white cards (`#ffffff`) reduces eye strain during long study sessions.
3. **Functional Color Coding:** Colors convey meaning consistently across the entire app:
   - **Teal (`--teal-soft`)** → Skills you **teach** / positive verification.
   - **Peach / Coral (`--peach`, `--coral`)** → Skills you **want to learn** / active alerts & badges.
   - **Lavender (`--lavender`, `--lavender-deep`)** → Primary brand accent, reciprocal swaps, and active messaging.
   - **Cream (`--cream`)** → Highlight pills, campus badges, and helpful callouts.
4. **WCAG 2.1 AA First:** Every foreground/background pairing meets or exceeds `4.5:1` contrast (`3.0:1` for large bold text).

---

## 2. Color Tokens (`app/globals.css`)

| CSS Variable         | Hex       | Role                                    | Verified Text Pairing & Contrast |
| -------------------- | --------- | --------------------------------------- | -------------------------------- |
| `--background`       | `#fbf6f2` | Page canvas                             | `--ink` (`16.9:1`, AAA)          |
| `--surface`          | `#ffffff` | Primary cards & inputs                  | `--ink` (`18.4:1`, AAA)          |
| `--surface-muted`    | `#f4ece4` | Secondary panels & hover states         | `--ink` (`15.2:1`, AAA)          |
| `--ink` / `--border` | `#141414` | Primary text, borders, sticker shadows  | —                                |
| `--muted-foreground` | `#5b564f` | Secondary body & helper text            | on `--surface` (`7.3:1`, AAA)    |
| `--lavender`         | `#a78bfa` | Brand accent, hero highlight, swap icon | `--ink` (`6.77:1`, AA)           |
| `--lavender-deep`    | `#6d28d9` | Deep accent strips & headers            | `#ffffff` (`7.61:1`, AAA)        |
| `--lavender-soft`    | `#d9ceff` | Soft highlight chips                    | `--ink` (`12.8:1`, AAA)          |
| `--coral`            | `#f26a7a` | Learn-mode accents, notification badges | `--ink` (`5.88:1`, AA)           |
| `--coral-soft`       | `#ffd9df` | Error banners & soft tags               | `--ink` (`14.1:1`, AAA)          |
| `--teal`             | `#2f7f6f` | Status dots & deep accent               | `#ffffff` (`4.75:1`, AA)         |
| `--teal-soft`        | `#d2f1e8` | Teach-skill chips & accepted status     | `--ink` (`15.1:1`, AAA)          |
| `--cream`            | `#fff8d6` | Campus pills & info badges              | `--ink` (`17.4:1`, AAA)          |
| `--mustard`          | `#f5a623` | Star ratings & warm badges              | `--ink` (`9.9:1`, AAA)           |
| `--peach`            | `#ffe3c4` | Learn-skill chips                       | `--ink` (`15.0:1`, AAA)          |
| `--charcoal`         | `#1e1e1e` | Primary CTA buttons                     | `#ffffff` (`16.7:1`, AAA)        |
| `--mint`             | `#86efac` | Live/example badges & success pills     | `--ink` (`13.7:1`, AAA)          |

---

## 3. Typography (`app/layout.tsx`)

Both fonts are self-hosted at build time via `next/font/google` (zero runtime external font requests, CSP-safe):

| Role               | Font Family         | CSS Variable                      | Weights                           | Usage                                                                   |
| ------------------ | ------------------- | --------------------------------- | --------------------------------- | ----------------------------------------------------------------------- |
| **Display & Body** | `Plus Jakarta Sans` | `--font-jakarta` (`font-sans`)    | `400`, `500`, `600`, `700`, `800` | Headings (`tracking-[-0.03em]`/`-0.04em`), body copy, buttons, labels   |
| **Monospace**      | `Geist Mono`        | `--font-geist-mono` (`font-mono`) | Default variable                  | Status codes (`404`), badge counters, step indicators, technical labels |

---

## 4. Surface & Elevation Primitives (`app/globals.css`)

| Utility Class      | Border                | Radius   | Shadow              | Usage                                                  |
| ------------------ | --------------------- | -------- | ------------------- | ------------------------------------------------------ |
| `.sticker-card`    | `2.5px solid #141414` | `30px`   | `5px 5px 0 #141414` | Hero cards, modals, error/404 containers, main panels  |
| `.sticker-card-sm` | `2px solid #141414`   | `22px`   | `3px 3px 0 #141414` | Peer discovery cards, swap request cards, review cards |
| `.sticker-pill`    | `2px solid #141414`   | `9999px` | `3px 3px 0 #141414` | Primary buttons, filter chips, mode toggles, nav pills |

---

## 5. Reusable UI Components (`components/`)

| Component             | Location                                     | Responsibility                                                                                                                          |
| --------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`              | `components/ui/button.tsx`                   | Primary (`charcoal`), secondary (`surface`), accent (`coral`, `lavender`), and ghost pill buttons with disabled/loading states          |
| `StickerSelect`       | `components/ui/sticker-select.tsx`           | Accessible custom dropdown with keyboard dismissal (`Escape`), `aria-expanded`, and sticker styling                                     |
| `MultiSelect`         | `components/ui/multi-select.tsx`             | Strict multi-select skill picker used in `RequestSwapModal` (prevents arbitrary free-text injection)                                    |
| `Navbar`              | `components/layout/navbar.tsx`               | Public marketing header with brand mark, anchor links, and login/signup CTAs                                                            |
| `DashboardHeader`     | `components/layout/dashboard-header.tsx`     | Authenticated app header: Logo left; `Home`, `Swaps` (with live badge), `Messages` center; Avatar dropdown (`Profile`, `Log out`) right |
| `AvatarEditorModal`   | `components/profile/avatar-editor-modal.tsx` | Interactive drag + zoom circular avatar cropper exporting `512×512` PNG/JPEG/WebP                                                       |
| `RequestSwapModal`    | `components/swaps/request-swap-modal.tsx`    | Structured swap request dialog with strict skill multi-select and 600-char cover letter                                                 |
| `CompleteReviewModal` | `components/swaps/complete-review-modal.tsx` | Interactive 1–5 star rating + short review dialog for completing swaps                                                                  |

---

## 6. Focus, Motion & Responsive Standards

- **Focus Ring:** `:focus-visible { outline: 2.5px solid var(--ink); outline-offset: 2px; }` globally.
- **Tactile Hover/Press:** `.sticker-pill` uses subtle `150ms cubic-bezier(0.22, 1, 0.36, 1)` translate + shadow compression.
- **Breakpoints:** Mobile-first (`<640px` single column), tablet (`sm`/`md` 2-column grids), desktop (`lg`/`xl` split-pane workspaces and 3-column discovery grids).
