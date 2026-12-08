# Contributing to PeerConnect

Thank you for your interest in contributing to **PeerConnect**! Please read this guide and [AGENTS.md](./AGENTS.md) before making changes so every contribution meets our security, quality, and accessibility standards.

---

## 1. Local Development Setup

1. **Prerequisites:** Node.js `22+`, `npm`, and a Supabase project.
2. **Install & configure:**
   ```bash
   git clone https://github.com/arhamchhajedd/PeerConnect.git
   cd PeerConnect
   npm install
   cp .env.example .env.local
   ```
3. **Apply SQL migrations (`0001` → `0014`):** Run each file in `supabase/migrations/` in sequential order inside the Supabase SQL Editor. See [docs/supabase-setup.md](./docs/supabase-setup.md) for step-by-step instructions.
4. **Run locally:**
   ```bash
   npm run dev
   ```

---

## 2. Engineering & Code Standards

- **Strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`):** Never introduce `any`, `@ts-ignore`, or unjustified type assertions.
- **Formatting & Lint Discipline:** All files follow `.prettierrc.json` and pass ESLint (`eslint --max-warnings 0`) with complexity (`≤ 10`), nesting (`≤ 3`), file size (`≤ 300` lines), and `no-console` (use `lib/logger.ts`) enforced. Husky + `lint-staged` run automatically on `git commit`.
- **Server Components by Default:** Keep data fetching in Next.js 16 Server Components; add `"use client"` only for interactive UI.
- **Next.js 16 Conventions:** Use `proxy.ts` (never deprecated `middleware.ts`), `PageProps<"/route">` / `LayoutProps<"/">`, and `next/image` for remote images.
- **Real Data Only:** Never merge mock data, hardcoded user counts, or fake API responses into production paths.
- **Design System Consistency:** Reuse the PeerConnect **Outlined Sticker + Pastel Color-Block** tokens defined in `app/globals.css` (`--background`, `--ink`, `--lavender`, `--lavender-deep`, `--coral`, `--teal`, `--cream`, `sticker-card`, `sticker-pill`) and maintain **WCAG 2.1 AA** color contrast (`≥ 4.5:1` for normal text, `≥ 3:1` for large bold text).
- **Complete UI States:** Every interactive flow must handle `loading`, `empty`, `success`, `error`, and `disabled` states.

---

## 3. Database Migration Rules

- **All SQL lives in `supabase/migrations/`:** Never scatter `.sql` files elsewhere.
- **Sequential & immutable:** Never edit an already-applied migration. Add a new numbered migration (e.g., `0015_add_session_scheduler.sql`) using idempotent SQL (`CREATE TABLE IF NOT EXISTS`, `DROP POLICY IF EXISTS`, `CREATE OR REPLACE FUNCTION`).
- **RLS mandatory:** Every new table in `public` must enable RLS with explicit `TO authenticated` / `TO anon` policies and ownership checks.
- **Keep types synchronized:** Update `types/database.ts` whenever tables, columns, or RPC signatures change.

---

## 4. Verification Gate (Required Before Any PR / Commit)

Run the unified validation gate locally and ensure **zero errors and zero warnings**:

```bash
npm run validate
```

(`npm run validate` runs `format:check`, `lint`, `typecheck`, `test:coverage`, and `build`.)

When touching routes, auth, or APIs, also run the live HTTP integration suite:

```bash
npm run start -- -p 3105
# In a second terminal:
TEST_BASE_URL=http://localhost:3105 npm run test:integration
```

GitHub Actions (`.github/workflows/ci.yml`) automatically runs `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test:coverage`, and `npm run build` on every push and pull request to `main` and `quality/**`.

---

## 5. Commit & Pull Request Guidelines

- **Commit format:** Use clear, imperative Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`).
- **Focused changes:** Keep each PR scoped to a single feature, bug fix, or doc update.
- **Never commit secrets:** Double-check `git status` to ensure `.env.local` or credentials are never staged.
- **Update documentation:** If you change environment variables, routes, migrations, or architecture, update `.env.example`, `README.md`, and the relevant file under `/docs`.
