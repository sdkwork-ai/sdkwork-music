# @sdkwork/music-mp-host

Typed host adapters and the WeChat (wx.*) implementation — the only package touching platform globals, plus the wx.request MusicApiPort adapter.

Public export boundary is `src/index.ts`. Depends only on allowed lower layers (mp-core/mp-commons); never constructs SDK clients — loaders take the injected `MusicApiPort`.
