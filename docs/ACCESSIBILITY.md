# Accessibility Compliance — PeerConnect

PeerConnect is designed to meet **WCAG 2.1 Level AA** accessibility standards across mobile, tablet, and desktop viewports.

---

## 1. Semantic HTML & Document Structure

- **Language declaration:** `<html lang="en">` is set in `app/layout.tsx`.
- **Landmark hierarchy:** Every page uses semantic `<header>`, `<nav>`, `<main id="main-content">`, `<section>`, and `<footer>` landmarks with a single logical `<h1>` and ordered `<h2>`/`<h3>` headings.
- **Skip-to-content link:** `app/layout.tsx` includes a keyboard-focusable `"Skip to main content"` link (`sr-only focus:not-sr-only`) targeting `#main-content`.
- **Error & 404 accessibility:** Custom `app/not-found.tsx`, `app/error.tsx`, and `app/global-error.tsx` provide clear headings, plain-language recovery guidance, and keyboard-reachable action links/buttons.

---

## 2. Color Contrast Audit (WCAG 2.1 AA)

All core color pairings in `app/globals.css` and UI components have been audited for WCAG AA contrast (`≥ 4.5:1` for normal text, `≥ 3.0:1` for large bold text):

| Foreground           | Background        | Hex Pairing            | Contrast Ratio | WCAG Status    |
| -------------------- | ----------------- | ---------------------- | -------------- | -------------- |
| `--ink`              | `--background`    | `#141414` on `#fbf6f2` | **16.9 : 1**   | AAA            |
| `--ink`              | `--surface`       | `#141414` on `#ffffff` | **18.4 : 1**   | AAA            |
| `--muted-foreground` | `--surface`       | `#5b564f` on `#ffffff` | **7.3 : 1**    | AAA            |
| `--ink`              | `--lavender`      | `#141414` on `#a78bfa` | **6.77 : 1**   | AA / AAA large |
| `--ink`              | `--coral`         | `#141414` on `#f26a7a` | **5.88 : 1**   | AA             |
| `#ffffff`            | `--lavender-deep` | `#ffffff` on `#6d28d9` | **7.61 : 1**   | AAA            |
| `#ffffff`            | `--charcoal`      | `#ffffff` on `#1e1e1e` | **16.7 : 1**   | AAA            |
| `--ink`              | `--cream`         | `#141414` on `#fff8d6` | **17.4 : 1**   | AAA            |

> **Audit Fix Applied (`A11Y-01`):** Previously, white text on `--lavender` (`2.72:1`), white text on `--coral` (`3.13:1`), and white text on `--lavender-deep` (`#8b5cf6`, `4.32:1`) fell below WCAG AA. All instances were updated to `text-ink` on lavender/coral and `--lavender-deep` was darkened to `#6d28d9` (`7.61:1`).

---

## 3. Keyboard Navigation & Focus Management

- **Visible Focus Ring:** Global `:focus-visible` rule in `app/globals.css` renders a crisp `2.5px solid #141414` outline with `2px` offset on all interactive elements.
- **Custom Select & Multi-Select:** `StickerSelect` and `MultiSelect` support keyboard focus, `Escape` dismissal, outside-click closing, `aria-expanded`, `aria-controls`, and `aria-describedby`.
- **Modals:** `RequestSwapModal`, `CompleteReviewModal`, and `AvatarEditorModal` use `role="dialog"`, `aria-modal="true"`, accessible close buttons (`aria-label`), and `Escape` key dismissal.
- **Navigation Dropdown:** `DashboardHeader` profile menu uses `aria-expanded`, `aria-haspopup="menu"`, `role="menu"`, and `Escape` dismissal.

---

## 4. Forms, Images & Screen Readers

- **Explicit Form Labels:** All inputs across Login, Signup, Onboarding (Steps 1–3), Profile Edit, Swap Request, and Review modals have associated `<label htmlFor="...">` elements and inline field-level error messages.
- **Decorative Icons:** Lucide icons inside buttons and badges use `aria-hidden="true"` so screen readers announce concise button labels without icon noise.
- **Meaningful Alt Text:** All user avatars (`next/image`) include descriptive `alt` text (`displayName`, `peer.display_name`, or `${displayName} profile photo`), with initials fallbacks when no avatar is uploaded.
- **Complete Interactive States:** Every async flow exposes explicit `loading`, `empty`, `success`, `error`, and `disabled` UI states.

---

## 5. Responsive Design

- Mobile-first Tailwind CSS 4 layouts tested across mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) viewports.
- Split-pane `/messages` workspace collapses cleanly on mobile with a back button between conversation list and active thread.
- Zero horizontal overflow bugs or layout shifts on core discovery, swap, profile, and onboarding flows.
