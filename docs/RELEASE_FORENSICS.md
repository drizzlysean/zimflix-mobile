# Release integrity forensics — android-v0.1.0-2 vs android-v0.1.0-3

_Phase 1 diagnosis (2026-12-16). No build was triggered for this investigation._

## Discrepancy resolved
- v0.1.0-**1** (`android-v0.1.0-1`): first CI release; metadata incomplete (early workflow).
- v0.1.0-**2** (`android-v0.1.0-2`, commit `7bacf29`, EAS `494d4015…`): workflow-computed
  versionCode fix. Complete metadata.
- v0.1.0-**3** (`android-v0.1.0-3`, commit `0b5ffd6`, EAS `4a71763f…`): extended-wait fix
  from the other session. Complete metadata. **Both reports were correct** — v3 is the
  successor of v2, produced after the extended-wait commit landed on origin.

## Artifact comparison (downloaded from GitHub Releases, verified locally)
| Check | v2 | v3 |
|---|---|---|
| Size | 107,696,692 B | 107,696,692 B (identical) |
| SHA-256 | `810536e0…e32c` | `2779c948…bfe6a` (matches published metadata) |
| Package / version | `com.zimflix.app` 0.1.0 / **2** | `com.zimflix.app` 0.1.0 / **3** |
| minSdk / targetSdk | 24 / 36 | 24 / 36 |
| Zip entries | 1,785 | 1,785 — **identical list (diff = 0)** |
| ABIs | arm64-v8a, armeabi-v7a, x86, x86_64 | same |
| zipalign -c | OK | OK ("Verification successful") |
| apksigner (v2 scheme) | verifies | verifies |
| Signer SHA-256 | `36797026…3570` | identical (same EAS-managed identity) |

## On-device install test (itel S666LN, Android 13, arm64-v8a)
- `pm install -r` of **v3: Success**. dumpsys: versionCode=3 installed.
- Launch: `.MainActivity` resumed; onboarding renders (language step screenshot).
- Installing **v2 over v3**: `Failure [INSTALL_FAILED_VERSION_DOWNGRADE: Downgrade
  detected: Update version code 2 is older than current 3]` — expected Android
  behaviour, captured live.

## Verdict
**Neither artifact is invalid.** The “Android rejected the APK” report does not
reproduce with the published v3 (or v2, structurally identical): both pass archive,
manifest, identity, ABI, zipalign and signature verification, and v3 installs + runs
on a real device. Most likely explanations for the original rejection: a downgrade
attempt (v2 over v3 → exact error above), a signature mismatch against a differently
signed existing install, or a truncated download (size/hash mismatch vs metadata).
No re-signing, no new build needed for integrity reasons. Signing identity preserved.

## Local tree note
Uncommitted local edits revert the workflow versioning fix and truncate `eas.json`
(invalid JSON). GitHub `main` (`7bacf29` lineage) is known-good; restore those two
files from HEAD before any commit (`git checkout -- eas.json .github/workflows/android-release.yml`).
