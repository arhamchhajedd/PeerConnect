## Summary

<!-- Briefly describe what this PR changes and why. -->

## Type of Change

- [ ] Bug fix (`fix:`)
- [ ] New feature (`feat:`)
- [ ] Security hardening / RLS update
- [ ] Performance / Accessibility / SEO improvement
- [ ] Documentation (`docs:`)
- [ ] Refactor / Tests / CI (`refactor:`, `test:`, `chore:`)

## Related Issues / Migrations

- Closes #<!-- issue number if applicable -->
- New SQL migration(s) added under `supabase/migrations/`: `None` / `0015_...`
- `types/database.ts` synchronized? `Yes` / `N/A`

## Verification Checklist (Required)

- [ ] `npx tsc --noEmit` passes with **0 errors**
- [ ] `npm run lint` passes with **0 errors and 0 warnings**
- [ ] `npm test` passes (all unit tests green)
- [ ] `npm run build` succeeds cleanly
- [ ] No fake/mock data added to production code
- [ ] No secrets or `.env.local` staged
- [ ] Server-side auth uses `getClaims()` / `getUser()` (never `getSession()`)
- [ ] Any new Postgres tables enable RLS with explicit `TO authenticated` / `TO anon` policies
- [ ] UI changes preserve WCAG 2.1 AA contrast and responsive layouts (mobile, tablet, desktop)
- [ ] Documentation updated (`README.md`, `.env.example`, `/docs/*`) if applicable

## Screenshots / Verification Notes

<!-- Attach before/after screenshots or command output if relevant. -->
