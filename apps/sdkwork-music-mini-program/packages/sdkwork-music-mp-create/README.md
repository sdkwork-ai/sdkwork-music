# @sdkwork/music-mp-create

Create form state, generation commands and generation detail loader.

Public export boundary is `src/index.ts`. Depends only on allowed lower layers (mp-core/mp-commons); never constructs SDK clients — loaders take the injected `MusicApiPort`.
