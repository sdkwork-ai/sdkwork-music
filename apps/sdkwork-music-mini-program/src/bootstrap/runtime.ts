import { MUSIC_MP_RUNTIME_ENV } from "./environment";
export function describeRuntime(): { profileId: string; target: string } { return { profileId: MUSIC_MP_RUNTIME_ENV.SDKWORK_PROFILE_ID, target: MUSIC_MP_RUNTIME_ENV.SDKWORK_RUNTIME_TARGET }; }
