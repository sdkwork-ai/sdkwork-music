# sdkwork-music-app-sdk

SDK family: `sdkwork-music-app-sdk`

API authority: `sdkwork-music-app-api`

API prefix: `/app/v3/api`

Audience: app, desktop, mobile, H5, and user-facing Music clients.

Generated languages: TypeScript

Authority OpenAPI:

`openapi/sdkwork-music-app-api.openapi.json`

Generated output:

`sdkwork-music-app-sdk-typescript/generated/server-openapi`

Canonical generator:

`..\sdkwork-sdk-generator\bin\sdkgen.js`

Generation:

```powershell
node .\bin\generate-sdk.mjs
```

Verification from the application root:

```powershell
pnpm sdk:check
pnpm test:node
pnpm verify
```

This SDK family is owner-only for `sdkwork-music` app-api routes. Appbase, IAM, Drive, or other dependency-owned APIs must stay in their own SDK families and be consumed through dependency SDKs or approved composed wrappers.

## SDKWork Documentation Contract

Domain: content
Capability: music
Package type: sdk-family
Status: ready

### Public API

Public exports are declared in `specs/component.spec.json` under `contracts.publicExports`.

### Required SDK Surface

- None declared in `specs/component.spec.json`.

### Configuration

Configuration keys and runtime entrypoints are declared in `specs/component.spec.json`.

### SaaS/Private/Local Behavior

This module follows the canonical standards linked from `specs/component.spec.json`, including deployment and runtime configuration rules where applicable.

### Security

Do not add secrets, live tokens, manual auth headers, or app-local credential handling to this module.

### Extension Points

Extension points are limited to declared public exports, runtime entrypoints, SDK clients, events, and config keys.

### Verification

- `pnpm test`

### Owner And Status

Owner and lifecycle status are tracked in `specs/component.spec.json`.

<!-- sdkwork:sdk-docs:start -->
<!-- sdkwork-docs:hash=9dfaa6874d17ec7a549c46697fe3a8005c2e2b7e4f19b530f2527cb0622cb890 template=1 -->
## SDK Capability Reference (Generated)

> Generated from `sdk-manifest.json`, `specs/component.spec.json`, and the family OpenAPI contract by `sdkwork-specs/tools/sync-sdk-docs.mjs`. Do not edit this block by hand; run the sync command after regenerating the SDK.

### Contract

| Fact | Value |
| --- | --- |
| Title | SDKWork Music App SDK |
| SDK family | `sdkwork-music-app-sdk` |
| SDK owner | `sdkwork-music` |
| API authority | `sdkwork-music-app-api` |
| Surface | `app-api` |
| API prefix | `/app/v3/api` |
| Protocol | `http-openapi` |
| Auth | dual-token |
| Primary client | `see generated README` |
| License | `AGPL-3.0-or-later` |

### Resource Operations

| Resource | Action | HTTP | Auth | Call path | Summary |
| --- | --- | --- | --- | --- | --- |
| `music.home.shelves` | `list` | `GET /app/v3/api/music/home/shelves` | dual-token | `music.home.shelves.list` | Music home.shelves.list |
| `music.search` | `list` | `GET /app/v3/api/music/search` | dual-token | `music.search.list` | Music search.query |
| `music.artists` | `list` | `GET /app/v3/api/music/artists` | dual-token | `music.artists.list` | Music artists.list |
| `music.albums` | `list` | `GET /app/v3/api/music/albums` | dual-token | `music.albums.list` | Music albums.list |
| `music.tracks` | `list` | `GET /app/v3/api/music/tracks` | dual-token | `music.tracks.list` | Music tracks.list |
| `music.playlists` | `list` | `GET /app/v3/api/music/playlists` | dual-token | `music.playlists.list` | Music playlists.list |
| `music.audio.assets` | `list` | `GET /app/v3/api/music/audio/assets` | dual-token | `music.audio.assets.list` | Music audio.assets.list |
| `music.charts` | `list` | `GET /app/v3/api/music/charts` | dual-token | `music.charts.list` | Music charts.list |
| `music.charts.entries` | `list` | `GET /app/v3/api/music/charts/{chartId}` | dual-token | `music.charts.entries.list` | Music charts.entries.list |
| `music.library.items` | `list` | `GET /app/v3/api/music/library/items` | dual-token | `music.library.items.list` | Music library.items.list |
| `music.library.items` | `create` | `POST /app/v3/api/music/library/items` | dual-token | `music.library.items.create` | Music library.items.create |
| `music.library.items` | `delete` | `DELETE /app/v3/api/music/library/items/{itemId}` | dual-token | `music.library.items.delete` | Music library.items.delete |
| `music.playlists.tracks` | `create` | `POST /app/v3/api/music/playlists/{playlistId}/tracks` | dual-token | `music.playlists.tracks.create` | Music playlists.tracks.create |
| `music.playlists.tracks` | `delete` | `DELETE /app/v3/api/music/playlists/{playlistId}/tracks/{trackId}` | dual-token | `music.playlists.tracks.delete` | Music playlists.tracks.delete |
| `music.playlists.follow` | `create` | `POST /app/v3/api/music/playlists/{playlistId}/follow` | dual-token | `music.playlists.follow.create` | Music playlists.follow.create |
| `music.playlists.follow` | `delete` | `DELETE /app/v3/api/music/playlists/{playlistId}/follow` | dual-token | `music.playlists.follow.delete` | Music playlists.follow.delete |
| `music.comments` | `list` | `GET /app/v3/api/music/comments` | dual-token | `music.comments.list` | Music comments.list |
| `music.comments` | `create` | `POST /app/v3/api/music/comments` | dual-token | `music.comments.create` | Music comments.create |
| `music.contentReports` | `create` | `POST /app/v3/api/music/content_reports` | dual-token | `music.contentReports.create` | Music contentReports.create |
| `music.recommendation.feedback` | `create` | `POST /app/v3/api/music/recommendation/feedback` | dual-token | `music.recommendation.feedback.create` | Music recommendation.feedback.create |
| `music.search.suggestions` | `list` | `GET /app/v3/api/music/search/suggestions` | dual-token | `music.search.suggestions.list` | Music search.suggestions.list |
| `music.downloads.entitlements` | `list` | `GET /app/v3/api/music/downloads/entitlements` | dual-token | `music.downloads.entitlements.list` | Music downloads.entitlements.list |
| `music.playback.sessions` | `list` | `GET /app/v3/api/music/playback/sessions` | dual-token | `music.playback.sessions.list` | Music playback.sessions.list |
| `music.playback.sessions` | `create` | `POST /app/v3/api/music/playback/sessions` | dual-token | `music.playback.sessions.create` | Music playback.sessions.create |
| `music.playback.sessions` | `update` | `PATCH /app/v3/api/music/playback/sessions/{sessionId}` | dual-token | `music.playback.sessions.update` | Music playback.sessions.update |
| `music.listeningHistory` | `list` | `GET /app/v3/api/music/listening_history` | dual-token | `music.listeningHistory.list` | Music listeningHistory.list |
| `music.playEvents` | `create` | `POST /app/v3/api/music/play_events` | dual-token | `music.playEvents.create` | Music playEvents.create |
| `music.generations.stylePresets` | `list` | `GET /app/v3/api/music/generations/style_presets` | dual-token | `music.generations.stylePresets.list` | Music generations.stylePresets.list |
| `music.generations.promptTemplates` | `list` | `GET /app/v3/api/music/generations/prompt_templates` | dual-token | `music.generations.promptTemplates.list` | Music generations.promptTemplates.list |
| `music.generations.providers` | `list` | `GET /app/v3/api/music/generations/providers` | dual-token | `music.generations.providers.list` | Music generations.providers.list |
| `music.generations.providerModels` | `list` | `GET /app/v3/api/music/generations/provider_models` | dual-token | `music.generations.providerModels.list` | Music generations.providerModels.list |
| `music.generations` | `list` | `GET /app/v3/api/music/generations` | dual-token | `music.generations.list` | Music generations.list |
| `music.generations` | `create` | `POST /app/v3/api/music/generations` | dual-token | `music.generations.create` | Music generations.create |
| `music.generations` | `retrieve` | `GET /app/v3/api/music/generations/{generationId}` | dual-token | `music.generations.retrieve` | Music generations.retrieve |
| `music.generations.events` | `list` | `GET /app/v3/api/music/generations/{generationId}/events` | dual-token | `music.generations.events.list` | Music generations.events.list |
| `music.generations.notifications` | `list` | `GET /app/v3/api/music/generations/notifications` | dual-token | `music.generations.notifications.list` | Music generations.notifications.list |
| `music.generations.notifications` | `update` | `PATCH /app/v3/api/music/generations/notifications/{notificationId}` | dual-token | `music.generations.notifications.update` | Music generations.notifications.update |

### Language Packages

| Language | Package | Install | Workspace | Status |
| --- | --- | --- | --- | --- |
| TypeScript | `@sdkwork/music-app-sdk` | `npm install @sdkwork/music-app-sdk` | `sdkwork-music-app-sdk-typescript` | materialized |

### Dependency SDKs

| Dependency workspace | Role | API authority | API prefix | Packages |
| --- | --- | --- | --- | --- |
| `cloudrouter-open-sdk` | ai-music-generation-provider-capability | `sdkwork-cloudrouter.ai` | `/v1` | csharp: Sdkwork.CloudRouter.Open.Sdk; flutter: cloudrouter_open_sdk; go: github.com/sdkwork/cloudrouter-open-sdk; java: com.sdkwork.cloudrouter:cloudrouter-o... |

### Agent And Machine Entrypoints

- [AGENTS.md](AGENTS.md) — agent integration guide
- [sdk-capabilities.json](sdk-capabilities.json) — machine-readable capability index
- [music-app-sdk-integration/SKILL.md](skills/music-app-sdk-integration/SKILL.md) — integration skill (declared in [skills/README.md](skills/README.md))
- Generated language READMEs: `sdkwork-music-app-sdk-typescript/generated/server-openapi/README.md`

### Regenerate And Verify

Run from the repository root:

```bash
node sdks/sdkwork-music-app-sdk/bin/generate-sdk.mjs
node ../sdkwork-specs/tools/sync-sdk-docs.mjs --repo .
node ../sdkwork-specs/tools/check-sdk-docs-standard.mjs --repo .
```

### License

`AGPL-3.0-or-later` — see repository [LICENSE](../../LICENSE).
<!-- sdkwork:sdk-docs:end -->
