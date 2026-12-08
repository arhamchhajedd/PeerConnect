# PeerConnect — Code Quality State (`quality/final-pass`)

> Persistent tracking file for the behavior-preserving Code Quality hardening pass.
> Branch: `quality/final-pass` | Starting tag: `pre-quality-pass` (`0d7927b`)

---

## 1. Baseline Metrics (Pre-Refactor Floor)

| Gate / Metric | Baseline Result | Target |
| --- | --- | --- |
| `npx next typegen && npx tsc --noEmit` | 0 errors | 0 errors |
| `npx tsc --noEmit --strict --noUncheckedIndexedAccess --noImplicitOverride` | 16 errors | 0 errors |
| `npm run lint -- --max-warnings 0` (baseline config) | 0 errors, 0 warnings | 0 errors, 0 warnings (strict config) |
| Strict ESLint audit (temporary rules) | **306 findings** (86 `no-magic-numbers`, 48 `curly`, 47 `max-lines-per-function`, 41 `explicit-module-boundary-types`, 30 `complexity`, 30 `no-nested-ternary`, 13 `max-lines`, 3 `no-console`, 3 `no-non-null-assertion`, 2 `max-nested-callbacks`, 2 `max-depth`, 1 `max-params`) | 0 findings |
| Unit tests (`npm run test:coverage`) | **15/15 pass** (3 suites) | ≥ 15 pass, 0 fail |
| Unit coverage (lines / branches / funcs) | **90.17% / 62.34% / 87.50%** | ≥ baseline |
| Integration tests (`npm run test:integration`) | **18/18 pass** (3 suites, live Next.js server) | ≥ 18 pass, 0 fail |
| Production build (`npm run build`) | 0 errors, 19/19 static pages, compiled in 782ms | 0 errors, same route table |
| `any` / `@ts-ignore` / `@ts-nocheck` | 0 | 0 |
| `eslint-disable` comments | 3 (`@next/next/no-img-element`, unjustified comments) | 0 unjustified |
| `console.*` / `debugger` | 3 (`console.error` in `api/peers`, `error.tsx`, `global-error.tsx`) | 0 direct calls (routed via `lib/logger.ts`) |
| `TODO` / `FIXME` / `HACK` / `XXX` | 0 | 0 |
| Files > 300 lines (non-generated) | **12** (plus `types/database.ts` at 371) | 0 |
| Circular dependencies (`madge`) | 0 | 0 |
| Dead code (`knip`) | 3 unused exports (`SKILL_CATEGORIES`, `SwapRequestInput`, `Json`) | 0 |
| Duplication (`jscpd`, min-lines 6, min-tokens 60) | 16 clones / 308 lines (**2.51%**) | < 3% (target < 1%) |
| `npm audit` | 0 vulnerabilities | 0 vulnerabilities |
| Prettier / `.editorconfig` / Husky / `validate` script | Missing | Configured & passing |

---

## 2. Smell Register

| File | Line(s) | Pillar | Smell | Planned Fix | Status |
| --- | --- | --- | --- | --- | --- |
| `components/onboarding/onboarding-wizard.tsx` | 1–1300 | READABLE / STRUCTURED | 1,300-line monolith, complexity 91, `!` assertion, duplicated constants & skill list | Split into stepper + 3 step components + shared `SkillManager` & `lib/profile/constants.ts` | Done (Batch 4) |
| `components/dashboard/peer-discovery-board.tsx` | 1–1103 | READABLE / STRUCTURED | 1,103-line monolith, complexity 43, fetch logic inside UI, duplicated `getInitials` | Extract `hooks/use-peer-discovery.ts` + hero, controls, card, states subcomponents | Done (Batch 5) |
| `components/profile/profile-view.tsx` | 1–991 | READABLE / STRUCTURED | 991-line monolith, complexity 65, `!` assertion, duplicated constants & skill studio | Split into banner header, edit form, overview cards, reviews panel; reuse `SkillManager` | Done (Batch 6) |
| `app/page.tsx` | 1–679 | READABLE / STRUCTURED | 679-line page with 539-line `HomePage` function | Extract landing data & section components under `components/landing/` | Done (Batch 3) |
| `components/messages/messages-workspace.tsx` | 1–608 | READABLE / STRUCTURED | 608-line file, Realtime subscription + UI coupled, 4 nested callbacks, duplicated `getInitials` | Extract `hooks/use-swap-chat.ts` + sidebar, header, message list, composer | Done (Batch 7) |
| `components/profile/avatar-editor-modal.tsx` | 1–468 | READABLE / CLEAN | 468-line modal, canvas math mixed with UI, magic numbers, 2 unjustified `eslint-disable` | Extract `lib/profile/crop-canvas.ts` + `hooks/use-avatar-cropper.ts`, document `<img>` reason | Done (Batch 6) |
| `components/swaps/swaps-board.tsx` | 1–459 | READABLE / CLEAN | 459-line file, 191-line inline map callback, `!` assertion, duplicated `getInitials` | Extract `swap-request-card.tsx`, `swap-tab-bar.tsx`, remove `!` | Done (Batch 7) |
| `components/profile/public-profile-view.tsx` | 1–406 | READABLE / STRUCTURED | 406-line file, complexity 32, duplicated `getInitials` | Split into header, skills grid, reviews section | Done (Batch 6) |
| `app/swaps/actions.ts` | 1–371 | STRUCTURED / READABLE | 371 lines, business/integrity logic inside server actions, duplicated `UUID_PATTERN` | Extract domain logic into `services/swaps.ts`, share `isValidUuid` | Done (Batch 2) |
| `lib/validation/onboarding.ts` | 1–357 | READABLE / CLEAN | 357 lines, 101-line `validatePersonalDetails` (complexity 27), magic bounds | Extract named bounds constants & focused field validators | Done (Batch 1) |
| `app/onboarding/actions.ts` | 1–345 | STRUCTURED / READABLE | 345 lines, storage upload & auth checks inline | Extract shared auth/storage helpers to `services/profile.ts` & `services/auth-context.ts` | Done (Batch 2) |
| `components/swaps/request-swap-modal.tsx` | 1–327 | READABLE | 327 lines, complexity 20, nested ternaries | Split header/form/footer subcomponents & helper functions | Done (Batch 7) |
| `app/dashboard/page.tsx`, `messages/page.tsx`, `swaps/page.tsx`, `profile/page.tsx`, `students/[id]/page.tsx` | various | STRUCTURED / CLEAN | Duplicated auth/profile/fallback/header/incoming-count boilerplate (5 clones) | Centralize in `services/auth-context.ts` & `services/peers.ts` | Done (Batch 2) |
| `app/api/peers/route.ts`, `app/api/swaps/[id]/messages/route.ts` | various | STRUCTURED / CLEAN | Duplicated API auth check, direct `console.error`, high GET complexity (26) | Extract `services/auth-context.ts`, `services/peers.ts`, `lib/logger.ts` | Done (Batch 2) |
| `components/ui/select.tsx`, `multi-select.tsx`, `layout/dashboard-header.tsx` | various | CLEAN / READABLE | Duplicated outside-click + Escape effect, nested ternaries, long render functions | Extract `hooks/use-dismissable-layer.ts` & small sub-components | Done (Batch 3) |
| `lib/skills/normalize-peers.ts`, `lib/validation/auth.ts`, `lib/validation/swaps.ts` | various | READABLE / CLEAN | Depth 4 nesting, complexity 12–24, duplicated cleaners, unused `knip` exports | Decompose helpers, share `lib/validation/common.ts`, remove unused exports | Done (Batch 1) |
| `types/database.ts` | 1–371 | CLEAN / STRUCTURED | 371 lines mixing DB table types and UI/RPC domain models; unused `Json` | Split domain interfaces to `types/domain.ts`, keep DB types concise | Done (Batch 1) |
| `eslint.config.mjs`, `tsconfig.json`, `package.json`, `.github/workflows/ci.yml` | various | STRUCTURED / CLEAN | Missing strict ESLint rules, `noUncheckedIndexedAccess`, Prettier, Husky, `validate` script | Enforce permanently in Batch 8 | Pending (Batch 8) |

---

## 3. Self-Score Rubric Tracking (Baseline → Target)

| ID | Max | Baseline | Target | Notes |
| --- | --- | --- | --- | --- |
| Q1 Structure & root hygiene | 12 | 9 | 12 | `services/` and `hooks/` missing; `types/` & `components/` have large monoliths |
| Q2 File/function size & complexity | 12 | 6 | 12 | 12 files > 300 lines (up to 1,300), 47 functions > 50 lines, 30 complexity > 10 |
| Q3 Naming & conventions | 10 | 9 | 10 | Generally clean; 86 magic numbers, 48 missing braces, 30 nested ternaries |
| Q4 Strict TypeScript | 10 | 9 | 10 | Zero `any`, but 16 `noUncheckedIndexedAccess` issues, 3 `!`, 41 missing boundary types |
| Q5 Dead code & duplication | 10 | 8 | 10 | 3 `knip` unused exports, 16 `jscpd` clones (2.51%), 3 direct `console.error` |
| Q6 Consistent patterns | 10 | 9 | 10 | Consistent stack, duplicated server loaders and dropdown behaviors |
| Q7 Separation of concerns | 10 | 7 | 10 | Data fetching, canvas math, Realtime, and validation logic inside large components/actions |
| Q8 In-code documentation | 8 | 6 | 8 | Sparse TSDoc on exports; 3 `eslint-disable` comments lack written rationale |
| Q9 Enforced tooling & `package.json` | 8 | 5 | 8 | Missing strict ESLint rules, Prettier, `.editorconfig`, Husky/lint-staged, `validate` script |
| Q10 Docs & centralized config/errors | 10 | 9 | 10 | Good docs, but `AGENTS.md` lists `services/`/`hooks/` that don't yet exist; logging ad-hoc |
| **Total** | **100** | **77** | **100** | — |

---

## 4. Batches Log

- **Batch 1 (`refactor: modularize lib utilities, shared types, and validation helpers`)**: ✅ Passed (`tsc` 0, `lint` 0, `tests` 18/18, cov 95.94% lines / 79.12% branches / 95.65% funcs, `build` 0). Extracted `lib/logger.ts`, `lib/validation/common.ts`, `lib/validation/onboarding-types.ts`, `lib/validation/onboarding-fields.ts`, `lib/profile/identity.ts`, `lib/profile/constants.ts`, `hooks/use-dismissable-layer.ts`, `types/domain.ts`; decomposed `normalize-peers.ts`, `auth.ts`, `onboarding.ts`, `swaps.ts`, `categories.ts`, `env.ts`, `banners.ts`; fixed all `knip` unused exports and added unit tests.
- **Batch 2 (`refactor: extract services layer and slim routes, actions, and server pages`)**: ✅ Passed (`tsc` 0, `lint` 0, `tests` 18/18, cov 95.94%, `build` 0). Created `services/auth-context.ts`, `services/peers.ts`, `services/swaps.ts`, `services/profile.ts`; thinned all API routes, Server Actions, Server Pages, error boundaries, and OG/icon generators; routed error logs through `lib/logger.ts`.
- **Batch 3 (`refactor: split landing page sections and refine UI, layout, and auth components`)**: ✅ Passed (`tsc` 0, `lint` 0, `tests` 18/18, cov 95.94%, `build` 0). Extracted `components/landing/*` (reducing `app/page.tsx` from 679 to 41 lines); adopted `useDismissableLayer` across `StickerSelect`, `StickerMultiSelect`, and `DashboardHeader`; removed nested ternaries and split oversized render functions.
- **Batch 4 (`refactor: modularize onboarding wizard and shared skills studio`)**: ✅ Passed (`tsc` 0, `lint` 0, `tests` 18/18, cov 95.94%, `build` 0). Reduced `onboarding-wizard.tsx` from 1,300 to 79 lines by extracting `hooks/use-onboarding-wizard.ts`, `hooks/use-skills-manager.ts`, `components/skills/*`, and focused onboarding step/sidebar/upload sub-components; eliminated `!` assertion and justified local ObjectURL preview `<img>`.
- **Batch 5 (`refactor: modularize peer discovery dashboard and extract peer-feed helpers`)**: ✅ Passed (`tsc` 0, `lint` 0, `tests` 19/19, `build` 0). Reduced `peer-discovery-board.tsx` from 1,103 to 180 lines by extracting `lib/skills/peer-feed.ts`, `hooks/use-peer-discovery.ts`, `dashboard-hero-banner.tsx`, `discovery-controls.tsx`, `safety-preferences-menu.tsx`, `peer-card.tsx`, and `peer-feed-states.tsx`; added unit tests for peer merging and smart-match ranking.
- **Batch 6 (`refactor: modularize profile studio, avatar cropper, and public profile view`)**: ✅ Passed (`tsc` 0, `lint` 0, `tests` 20/20, `build` 0). Extracted `lib/profile/avatar-crop.ts`, `hooks/use-avatar-cropper.ts`, `profile-preview-card.tsx`, `profile-details-form.tsx`, `profile-reviews-list.tsx`, and `public-profile-header.tsx`; reused `useSkillsManager` & `SkillComposerForm`; added unit tests for avatar crop geometry.
- **Batch 7 (`refactor: modularize messaging workspace and swaps components`)**: ✅ Verified (`tsc` 0, `lint` 0, `tests` 20/20, `build` 0). Extracted `hooks/use-swap-chat.ts`, `conversations-sidebar.tsx`, `chat-thread-pane.tsx`, and `swap-request-card.tsx`; decomposed `request-swap-modal.tsx` and `complete-review-modal.tsx`; eliminated `!` assertions and duplicated `getInitials`.

---

## 5. Decisions & Skipped Batches

- Branch `quality/final-pass` created cleanly from `main` (`0d7927b`) and tagged `pre-quality-pass`.
- Removed 3 untracked scratch log files (`scratch_lh_home.json`, `scratch_srv_err.log`, `scratch_srv_out.log`) before starting.
- `eslint-plugin-import@2.32.0` (bundled by `eslint-config-next`) crashes on ESLint 10 (`sourceCode.getTokenOrCommentBefore is not a function`) when `import/order` is enabled; we will use ESLint 10-compatible import ordering (`eslint-plugin-simple-import-sort` or `sort-imports`) + `madge --circular` for cycle enforcement instead of weakening ESLint version.
