# Provider integration inventory (Phase 5/6)

Never paste secrets in chat. Set keys only via EAS env / GitHub secrets / server env.

| Provider | Enables | Key/credential needed | User authorisation | Commercial use | Works without it? | Status |
|---|---|---|---|---|---|---|
| Supabase (shared project) | Auth, catalogue DB, storage, notifications data | Publishable key (in app, RLS-enforced); service-role key **server-only** (web) | Email/password accounts | Own platform | Local guest/preview mode | **Live** — tables applied, REST verified |
| YouTube IFrame Player API (`youtube-nocookie` embed via official player) | Playback of eligible public videos (films/music videos/podcasts in research archive) with native controls + attribution | **None** for embeds (no API key). Data API v3 key only if fetching metadata server-side | None | Embeds per YouTube ToS; music rights per-video; embedding-disabled videos must show unavailable state | Yes — direct-hosted playback still works | **Not started** — needs `react-native-youtube-iframe`-class integration + device test (WebView config-sensitive), plus embedding-eligibility handling |
| Apple Music (MusicKit JS / Android WebView bridge) | Catalogue search + previews; full playback for subscribers | MusicKit developer token (Apple Developer Program, paid) + user MusicKit authorisation | **Yes — Apple ID** for full playback | Apple Music API terms; subscription playback only | Previews/catalogue metadata limited without token | **Blocked** — needs Apple Developer enrolment + token; do not claim full playback until tested |
| Spotify Web API / Playback SDK | Metadata + **external** playback links only | Spotify app credentials (Client ID/Secret server-side) | OAuth for personalised features | **No unauthorised commercial streaming**; SDK playback needs Premium + Spotify Connect restrictions | Yes — link-out only | **Not started** — metadata/link-out only; never present as Zimflix streaming |
| Expo EAS Build | Android APK/AAB builds + signing | `EXPO_TOKEN` (GitHub secret) ✅ set | Expo account | Included in Expo plans (build minutes) | Local Gradle blocked on this PC (MAX_PATH) | **Live** — releases v1–v3 published |
| GitHub Releases | Public APK distribution + metadata JSON | `GITHUB_TOKEN` (automatic in Actions) | None (public repo) | n/a | EAS artifact URLs as fallback | **Live** — `android-v0.1.0-3` latest |
| Transcoding/HLS pipeline (future) | Adaptive streaming, offline packages | Provider TBD (e.g. Mux/Cloudflare Stream/self-hosted ffmpeg) | n/a | Per-provider | Direct MP4/HLS URLs from authorised hosts | **Not started** — do not claim HLS/DRM until built + tested |

## Cost/quota notes
- Supabase Free tier (Nano projects pause when idle ~1 week — a plausible cause of the
  earlier outage window; keep the project active or upgrade before launch).
- EAS build minutes count against Expo plan limits.
- YouTube embeds: no per-play cost; Data API quota applies only to metadata fetching.
- Apple Developer Program: annual fee; MusicKit token management required.
