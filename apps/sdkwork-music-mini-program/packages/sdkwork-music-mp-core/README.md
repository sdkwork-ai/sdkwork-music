# @sdkwork/music-mp-core

Runtime config types, DTO mirrors of the Music app-api OpenAPI schemas, the
`MusicApiPort` service contract, the demo fallback port, the token/session
store, and the route registry.

## Why a port instead of the generated SDK in the bundle

`@sdkwork/music-app-sdk` is the generated browser (fetch-based) TypeScript SDK.
The WeChat runtime bundle must be self-contained CommonJS; the fetch-based SDK
does not bundle cleanly for the `wx` runtime. Following
`MINI_PROGRAM_APP_ARCHITECTURE_SPEC.md` section 7 (generated app SDK *or*
approved wrappers), mp-core defines `MusicApiPort` mirroring the
`@sdkwork/music-app-sdk` surface, implemented by:

- a `wx.request`-based adapter in `@sdkwork/music-mp-host` (envelope unwrap,
  Authorization/Access-Token headers from the session store, server-resolved
  tenant scope — no tenant id is ever sent), used when an access token exists;
- the demo port in this package (`createDemoMusicApiPort`) as fallback so
  WeChat DevTools preview works without a backend, using the same demo
  ids/titles as web (Digital Dreams / The SDK Workers, Summer Vibes 2026,
  Neural Symphony).

DTO types here mirror the OpenAPI schemas under
`sdks/sdkwork-music-app-sdk/openapi/`; application code must not import the
generated browser SDK into the mini bundle.
