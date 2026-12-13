# SDKWork Music Common Packages

Shared React packages consumed by the music mobile surfaces (H5 and hosts
built on the mobile React UI stack). These packages are libraries, not
runnable application roots.

| Package | Purpose |
| --- | --- |
| `packages/sdkwork-music-mobile-react-playback` | Queue audio store (`zustand`), mini player, full player page |
| `packages/sdkwork-music-mobile-react-generation` | Suno-aligned AI music creation page (Simple/Custom modes, task list) and generation components |

Business API access stays in each host application's service layer through
the generated `@sdkwork/music-app-sdk`; these packages render UI and own
local playback/generation view state only.
