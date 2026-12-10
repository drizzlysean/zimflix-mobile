# Fastest path to a launchable Zimflix app

Ordered by dependency. Everything in rows 1–3 is owner/devops-only and takes
under an hour of hands-on time; rows 4–6 need content/code decisions.

| # | Step | Owner action | Time | Unblocks |
|---|------|--------------|------|----------|
| 1 | Restore the Supabase project (host currently does not resolve) | Reactivate/restore project `vqsulwwcrirxbymdhdul`, or create a new project and note URL + publishable key | ~15 min | Auth, catalogue reads |
| 2 | Jointly review + apply `docs/supabase-catalogue-schema.sql` | Confirm it sits alongside the existing `waitlist` table (untouched), run in SQL editor | ~20 min | All data screens |
| 3 | Set env vars for EAS (never commit) | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in EAS secrets / `.env` | 5 min | Signed builds talk to backend |
| 4 | Publish first real content | 3–5 rights-cleared titles + 1 study subject's lessons via web admin/storage | 1–2 days (rights, not tech) | Play/Study stop being empty |
| 5 | Device QA pass | Run `scripts/device-qa.ps1` on the Galaxy A15; fix any native issues found | 1–2 h | Confidence to ship preview |
| 6 | EAS preview → internal testers | `eas build -p android --profile preview`, distribute APK link | ~30 min build | Real-user feedback |
| 7 | Production track | Play Console app, AAB via `--profile production`, store listing, privacy policy URL | 1 day + review | Public launch |

## Deliberately deferred (do not let these block launch)

- Payments/checkout, creator payouts, virtual gifts — need a chosen provider
  and business registration decisions first.
- Live sport streaming — rights-heavy; recorded-only at launch by design.
- HLS offline packaging — streaming works without it; downloads support
  direct authorised files today.
- Full Shona/isiNdebele translation — greetings + key labels ship now; full
  translation should be done with native speakers, not machine filler.
- iOS — config is ready; needs a Mac/Xcode or EAS iOS build + Apple enrolment.

## Critical risks to retire early

1. **Backend dormancy** — if the Supabase project stays paused, every build
   shows preview-mode notices. Row 1 is the single highest-value action.
2. **Rights clearance** — the catalogue cannot be seeded with placeholder
   media; start creator/publisher verification in parallel with row 5.
3. **Legal review** — Terms/Privacy in-app are drafts; budget a review day
   before public launch (Play Console requires a privacy policy URL anyway).
