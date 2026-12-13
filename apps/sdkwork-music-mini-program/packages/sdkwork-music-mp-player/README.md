# @sdkwork/music-mp-player

Track detail, comments, playback payloads and queue helpers.

Public export boundary is `src/index.ts`. Depends only on allowed lower layers (mp-core/mp-commons); never constructs SDK clients — loaders take the injected `MusicApiPort`.
