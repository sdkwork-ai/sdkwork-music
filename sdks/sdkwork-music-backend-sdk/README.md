# sdkwork-music-backend-sdk

SDK family: `sdkwork-music-backend-sdk`

API authority: `sdkwork-music-backend-api`

API prefix: `/backend/v3/api`

Audience: backend/admin, operator, automation, and control-plane Music clients.

Generated languages: TypeScript

Authority OpenAPI:

`openapi/sdkwork-music-backend-api.openapi.json`

Generated output:

`sdkwork-music-backend-sdk-typescript/generated/server-openapi`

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

This SDK family is owner-only for `sdkwork-music` backend-api routes. It must not expose appbase login/session flows or app/user-facing app-api behavior.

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
<!-- sdkwork-docs:hash=9633f0780e31e8eb8843e680f160660e5f414e5b2061c7642bd2d5e8b401f249 template=1 -->
## SDK Capability Reference (Generated)

> Generated from `sdk-manifest.json`, `specs/component.spec.json`, and the family OpenAPI contract by `sdkwork-specs/tools/sync-sdk-docs.mjs`. Do not edit this block by hand; run the sync command after regenerating the SDK.

### Contract

| Fact | Value |
| --- | --- |
| Title | SDKWork Music Backend SDK |
| SDK family | `sdkwork-music-backend-sdk` |
| SDK owner | `sdkwork-music` |
| API authority | `sdkwork-music-backend-api` |
| Surface | `backend-api` |
| API prefix | `/backend/v3/api` |
| Protocol | `http-openapi` |
| Auth | dual-token |
| Primary client | `see generated README` |
| License | `AGPL-3.0-or-later` |

### Resource Operations

| Resource | Action | HTTP | Auth | Call path | Summary |
| --- | --- | --- | --- | --- | --- |
| `music.artists.management` | `list` | `GET /backend/v3/api/music/artists` | dual-token | `music.artists.management.list` | Music artists.management.list |
| `music.artists` | `create` | `POST /backend/v3/api/music/artists` | dual-token | `music.artists.create` | Music artists.create |
| `music.albums.management` | `list` | `GET /backend/v3/api/music/albums` | dual-token | `music.albums.management.list` | Music albums.management.list |
| `music.albums` | `create` | `POST /backend/v3/api/music/albums` | dual-token | `music.albums.create` | Music albums.create |
| `music.tracks.management` | `list` | `GET /backend/v3/api/music/tracks` | dual-token | `music.tracks.management.list` | Music tracks.management.list |
| `music.tracks` | `create` | `POST /backend/v3/api/music/tracks` | dual-token | `music.tracks.create` | Music tracks.create |
| `music.tracks` | `publish` | `POST /backend/v3/api/music/tracks/{trackId}/publish` | dual-token | `music.tracks.publish` | Music tracks.publish |
| `music.tracks` | `archive` | `POST /backend/v3/api/music/tracks/{trackId}/archive` | dual-token | `music.tracks.archive` | Music tracks.archive |
| `music.playlists.management` | `list` | `GET /backend/v3/api/music/playlists` | dual-token | `music.playlists.management.list` | Music playlists.management.list |
| `music.audio.assets.management` | `list` | `GET /backend/v3/api/music/audio/assets` | dual-token | `music.audio.assets.management.list` | Music audio.assets.management.list |
| `music.audio.assets` | `create` | `POST /backend/v3/api/music/audio/assets` | dual-token | `music.audio.assets.create` | Music audio.assets.create |
| `music.charts.management` | `list` | `GET /backend/v3/api/music/charts` | dual-token | `music.charts.management.list` | Music charts.management.list |
| `music.charts` | `create` | `POST /backend/v3/api/music/charts` | dual-token | `music.charts.create` | Music charts.create |
| `music.charts` | `update` | `PATCH /backend/v3/api/music/charts/{chartId}` | dual-token | `music.charts.update` | Music charts.update |
| `music.charts.entries` | `create` | `POST /backend/v3/api/music/charts/{chartId}/entries` | dual-token | `music.charts.entries.create` | Music charts.entries.create |
| `music.recommendation.shelves.management` | `list` | `GET /backend/v3/api/music/recommendation/shelves` | dual-token | `music.recommendation.shelves.management.list` | Music recommendation.shelves.management.list |
| `music.recommendation.shelves` | `create` | `POST /backend/v3/api/music/recommendation/shelves` | dual-token | `music.recommendation.shelves.create` | Music recommendation.shelves.create |
| `music.recommendation.feedback.management` | `list` | `GET /backend/v3/api/music/recommendation/feedback` | dual-token | `music.recommendation.feedback.management.list` | Music recommendation.feedback.management.list |
| `music.contentReports.management` | `list` | `GET /backend/v3/api/music/content_reports` | dual-token | `music.contentReports.management.list` | Music contentReports.management.list |
| `music.contentReports` | `resolve` | `POST /backend/v3/api/music/content_reports/{reportId}/resolve` | dual-token | `music.contentReports.resolve` | Music contentReports.resolve |
| `music.generations.stylePresets.management` | `list` | `GET /backend/v3/api/music/generations/style_presets` | dual-token | `music.generations.stylePresets.management.list` | Music generations.stylePresets.management.list |
| `music.generations.stylePresets` | `create` | `POST /backend/v3/api/music/generations/style_presets` | dual-token | `music.generations.stylePresets.create` | Music generations.stylePresets.create |
| `music.generations.stylePresets` | `update` | `PATCH /backend/v3/api/music/generations/style_presets/{presetId}` | dual-token | `music.generations.stylePresets.update` | Music generations.stylePresets.update |
| `music.generations.promptTemplates.management` | `list` | `GET /backend/v3/api/music/generations/prompt_templates` | dual-token | `music.generations.promptTemplates.management.list` | Music generations.promptTemplates.management.list |
| `music.generations.promptTemplates` | `create` | `POST /backend/v3/api/music/generations/prompt_templates` | dual-token | `music.generations.promptTemplates.create` | Music generations.promptTemplates.create |
| `music.generations.promptTemplates` | `update` | `PATCH /backend/v3/api/music/generations/prompt_templates/{templateId}` | dual-token | `music.generations.promptTemplates.update` | Music generations.promptTemplates.update |
| `music.generations.creditLedger` | `list` | `GET /backend/v3/api/music/generations/credit_ledger` | dual-token | `music.generations.creditLedger.list` | Music generations.creditLedger.list |
| `music.generations.management` | `list` | `GET /backend/v3/api/music/generations` | dual-token | `music.generations.management.list` | Music generations.management.list |
| `music.generations.providers.management` | `list` | `GET /backend/v3/api/music/generations/providers` | dual-token | `music.generations.providers.management.list` | Music generations.providers.management.list |
| `music.generations.providers` | `create` | `POST /backend/v3/api/music/generations/providers` | dual-token | `music.generations.providers.create` | Music generations.providers.create |
| `music.generations.providers` | `update` | `PATCH /backend/v3/api/music/generations/providers/{providerId}` | dual-token | `music.generations.providers.update` | Music generations.providers.update |
| `music.generations.providerModels.management` | `list` | `GET /backend/v3/api/music/generations/provider_models` | dual-token | `music.generations.providerModels.management.list` | Music generations.providerModels.management.list |
| `music.generations.providerModels` | `create` | `POST /backend/v3/api/music/generations/provider_models` | dual-token | `music.generations.providerModels.create` | Music generations.providerModels.create |
| `music.generations.attempts` | `list` | `GET /backend/v3/api/music/generations/{generationId}/attempts` | dual-token | `music.generations.attempts.list` | Music generations.attempts.list |
| `music.generations.events.management` | `list` | `GET /backend/v3/api/music/generations/events` | dual-token | `music.generations.events.management.list` | Music generations.events.management.list |
| `music.generations` | `sync` | `POST /backend/v3/api/music/generations/{generationId}/sync` | dual-token | `music.generations.sync` | Music generations.sync |
| `music.generations.webhooks` | `create` | `POST /backend/v3/api/music/generations/webhooks/{providerCode}/events` | dual-token | `music.generations.webhooks.create` | Music generations.webhooks.receive |
| `music.generations` | `moderate` | `POST /backend/v3/api/music/generations/{generationId}/moderate` | dual-token | `music.generations.moderate` | Music generations.moderate |
| `music.generations` | `publish` | `POST /backend/v3/api/music/generations/{generationId}/publish` | dual-token | `music.generations.publish` | Music generations.publish |
| `music.rights.policies.management` | `list` | `GET /backend/v3/api/music/rights/policies` | dual-token | `music.rights.policies.management.list` | Music rights.policies.management.list |
| `music.rights.policies` | `create` | `POST /backend/v3/api/music/rights/policies` | dual-token | `music.rights.policies.create` | Music rights.policies.create |
| `music.rights.policies.territories` | `create` | `POST /backend/v3/api/music/rights/policies/{policyId}/territories` | dual-token | `music.rights.policies.territories.create` | Music rights.policies.territories.create |
| `music.moderation.signals` | `list` | `GET /backend/v3/api/music/moderation/signals` | dual-token | `music.moderation.signals.list` | Music moderation.signals.list |
| `music.releases` | `list` | `GET /backend/v3/api/music/releases` | dual-token | `music.releases.list` | Music releases.list |
| `music.releases.channels` | `create` | `POST /backend/v3/api/music/releases/{releaseId}/channels` | dual-token | `music.releases.channels.create` | Music releases.channels.create |

### Language Packages

| Language | Package | Install | Workspace | Status |
| --- | --- | --- | --- | --- |
| TypeScript | `@sdkwork/music-backend-sdk` | `npm install @sdkwork/music-backend-sdk` | `sdkwork-music-backend-sdk-typescript` | materialized |

### Dependency SDKs

| Dependency workspace | Role | API authority | API prefix | Packages |
| --- | --- | --- | --- | --- |
| `cloudrouter-open-sdk` | ai-music-generation-provider-capability | `sdkwork-cloudrouter.ai` | `/v1` | csharp: Sdkwork.CloudRouter.Open.Sdk; flutter: cloudrouter_open_sdk; go: github.com/sdkwork/cloudrouter-open-sdk; java: com.sdkwork.cloudrouter:cloudrouter-o... |

### Agent And Machine Entrypoints

- [AGENTS.md](AGENTS.md) — agent integration guide
- [sdk-capabilities.json](sdk-capabilities.json) — machine-readable capability index
- [music-backend-sdk-integration/SKILL.md](skills/music-backend-sdk-integration/SKILL.md) — integration skill (declared in [skills/README.md](skills/README.md))
- Generated language READMEs: `sdkwork-music-backend-sdk-typescript/generated/server-openapi/README.md`

### Regenerate And Verify

Run from the repository root:

```bash
node sdks/sdkwork-music-backend-sdk/bin/generate-sdk.mjs
node ../sdkwork-specs/tools/sync-sdk-docs.mjs --repo .
node ../sdkwork-specs/tools/check-sdk-docs-standard.mjs --repo .
```

### License

`AGPL-3.0-or-later` — see repository [LICENSE](../../LICENSE).
<!-- sdkwork:sdk-docs:end -->
