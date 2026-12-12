# Repository architecture — audit (Phase 1)

Status labels used throughout: **Inspected** · **Implemented** · **Applied remotely** · **Built** · **Tested** · **Published** · **Pending approval**.

## Actual structure (inspected 2026-12-12)

```text
Zimflix_Launch_Site_Source_v1/
├── zimflix-site/                  ← Next.js website repo (own .git)
│   └── branch feat/streaming-web-client (1 uncommitted file, not ours to touch)
└── zimflix/                       ← plain container folder (NOT a git repo)
    └── apps/
        └── mobile/                ← Expo app repo (own .git, nested inside container)
```

- **Not a monorepo.** Website and mobile are **separate git repositories** in sibling
  directories under separate parents. No shared root history exists to preserve.
- **Website repo remotes:** `origin` = `github.com/kayslameck5/zimflix` (the user's
  stated repo — canonical), `fork` = `github.com/drizzlysean/zimflix`.
- **Mobile repo:** branch `main`, 5 commits, **no remotes configured**, clean tree
  (+ this phase's local changes). Nothing has been pushed from mobile.
- **EAS project** `@mrseannyakutira/zimflix` is linked from mobile `app.json`
  (projectId `224dda87-a144-4c12-9060-daaa7f722cff`) — independent of git structure.

## Recommendation (Pending approval)

**Keep two repositories; do not push mobile into `kayslameck5/zimflix` without an
explicit restructuring decision.** Safest incremental path:

1. Create a new GitHub repo for mobile (e.g. `kayslameck5/zimflix-mobile`), add as
   `origin` on the mobile repo, push `main`. (Private by default; see release-assets
   note in `ANDROID_RELEASE_PIPELINE.md`.)
2. Alternative (only if you want one repo): rebuild history deliberately — import
   `apps/mobile` into a fresh monorepo layout with `apps/web` + `apps/mobile` and
   path-filtered history. This is a one-way, history-rewriting decision; do not do
   it casually, and never force-push over `kayslameck5/zimflix` main.
3. The `.github/workflows/android-release.yml` prepared this phase lives at the
   **mobile repo root** and triggers only on mobile paths — correct for the
   two-repo layout. In a future monorepo it would move under
   `.github/workflows/` with `apps/mobile/**` path filters (already written that way).

No remotes were modified, no history rewritten, nothing pushed in this phase.
