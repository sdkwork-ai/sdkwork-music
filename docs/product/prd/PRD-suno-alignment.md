# PRD — Suno Capability Alignment (PC Web / H5 / Mini Program / Flutter)

Status: active
Owner: SDKWork maintainers
Application: music (`sdkwork-music`)
Updated: 2026-12-14
Specs: `REQUIREMENTS_SPEC.md`, `APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md`, `APP_PC_ARCHITECTURE_SPEC.md`, `APP_H5_ARCHITECTURE_SPEC.md`, `MINI_PROGRAM_APP_ARCHITECTURE_SPEC.md`, `FLUTTER_APP_MOBILE_ARCHITECTURE_SPEC.md`

## 1. Goal

Initialize all four client surfaces of SDKWork Music per `sdkwork-specs`
(PC React web, H5/Capacitor mobile web, WeChat mini program, Flutter mobile)
and align their capability set with Suno's mobile app and PC web app, driven
by the existing `app-v3` music API (no new backend endpoints): every client
workflow maps to a generated `@sdkwork/music-app-sdk` method, with demo-data
fallback so each surface is previewable before a backend is reachable.

## 2. Canonical route set (all surfaces)

Route ids follow `<surface>.<domain>.<capability>.<screen>` and align across
PC, H5, mini program and Flutter (`APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md`).

| Route id | PC | H5 | Mini program | Flutter | Backend (app SDK) |
| --- | --- | --- | --- | --- | --- |
| `app.music.home.home` | `/` | `/` (tab) | tab `pages/home` | `/` (tab) | `home.shelves.list` |
| `app.music.search.search` | `/search` | `/search` (tab, incl. Discover browse) | tab `pages/search` | `/discover` (tab) | `search.list`, `search.suggestions.list` |
| `app.music.discover.charts` | `/discover` | in `/search` | in search page | in `/discover` | `charts.list`, `artists.list`, `albums.list`, `playlists.list` |
| `app.music.discover.chart` | `/charts/:chartId` | `/charts/:id` | subpackage `discover` | `/charts/:id` | `charts.entries.list` |
| `app.music.discover.artist` | `/artists/:id` | `/artists/:id` | subpackage `discover` | `/artists/:id` | `artists.list`, `tracks.list?artistId` |
| `app.music.create.create` | `/create` | `/create` (tab) | tab `pages/create` | `/create` (tab) | `generations.create`, `stylePresets/promptTemplates/providers/providerModels.list` |
| `app.music.create.generation` | `/generations/:id` | `/generations/:id` | subpackage `create` | `/generations/:id` | `generations.retrieve`, `generations.events.list` (poll ≤ terminal) |
| `app.music.library.library` | `/library`, `/generations` | `/library` (tab) | tab `pages/library` | `/library` (tab) | `library.items.*`, `listeningHistory.list`, `generations.list` |
| `app.music.library.playlist` | `/playlists/:id` | `/playlists/:id` | subpackage `library` | `/playlists/:id` | `playlists.tracks.*`, `playlists.follow.*` |
| `app.music.player.track` | `/tracks/:id` + bottom player | `/tracks/:id` (full player) + mini player | subpackage `player` | `/tracks/:id` + mini/full player | `playback.sessions.*`, `playEvents.create` |
| `app.music.profile.profile` | in `/library` | `/profile` (tab) | tab `pages/profile` | `/profile` (tab) | `downloads.entitlements.list` |
| `app.music.profile.notifications` | in `/library` | `/notifications` | subpackage `library` | `/notifications` | `generations.notifications.list/update` |

Tab-root routes are exactly the tab pages; secondary routes never render a
tab bar (mini program uses the native `tabBar` mechanism).

## 3. Suno capability -> implementation mapping

| Suno capability (web + mobile) | SDKWork Music implementation |
| --- | --- |
| Home feed with personalized shelves | Home shelves (`personalized/new_release/chart/playlist/ai_generation/editorial`) |
| Search songs/artists/albums/playlists + hot suggestions | Search page: `q` + type filter, suggestion chips, grouped results |
| Charts / trending / discover browse | Discover: charts, artists, albums, playlists |
| Create — Simple mode (prompt) | Create page simple mode → `text_to_music` |
| Create — Custom mode (lyrics + style + title) | Custom mode → `lyrics_to_music` with `lyricsPrompt`, `styleTags` |
| Instrumental toggle | `providerOptions.instrumental` |
| Style presets / prompt templates ("style of music") | `stylePresets.list`, `promptTemplates.list` chips/apply |
| Model selection (Suno chirp versions) | `providerModels.list` picker (defaults from API) |
| Advanced: duration, variant count, negative prompt, seed | bounded by selected model min/max |
| Generation progress + notifications | Poll `generations.retrieve` until terminal status; `events.list`; notifications list/mark-read |
| Two variants per generation, play/like/download | Variant cards: play, like (`recommendation.feedback`), save to library, download entitlement check |
| Extend / Cover a song | Track & variant actions prefill Create (`reference_to_music`/`arrangement`, `referenceDriveUri`) |
| Library: liked, created, playlists, history | Library page sections (saved items, history, creations, playlists) |
| Playlist create-by-adding, follow | Add-to-playlist picker (`playlists.tracks.create`), follow/unfollow |
| Full player: queue, shuffle/repeat, seek, volume | Queue player (PC bar / H5 mini+full / Flutter controller / mini track page), `playEvents`, playback sessions |
| Comments, report, feedback (not interested) | Track comments (`comments.*`), `contentReports.create`, `recommendation.feedback.create` |
| Downloads / subscription entitlement | `downloads.entitlements.list` status + open audio |

## 4. Non-goals / platform limits (documented, not silently dropped)

- Synced lyric highlighting, stems download, persona/voice cloning, and
  community feed publishing have no backend contract in `app-v3` music API;
  they are out of scope until the API/SDK surface grows (no raw-HTTP bypass).
- Flutter ships without an audio plugin (none in the offline pub cache); the
  player controller models queue/progress/seek and reports play events, and
  binds a real audio URL through the same controller when a plugin lands.
- Mini program playback uses the platform background-audio capability through
  the `mp-host` adapter contract only.

## 5. Acceptance

Each surface: strict typecheck passes, production build succeeds
(PC/H5 Vite browser dist layout, mini program bundle + page/manifest
invariant tests, Flutter `analyze` + `test`), all canonical routes above
reachable, SDK writes carry `Idempotency-Key`, no client-supplied
tenant/organization ids, int64 ids remain strings end-to-end.
