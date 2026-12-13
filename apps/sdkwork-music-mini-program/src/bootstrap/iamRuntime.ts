import { createInMemoryMusicSessionStore, type MusicSessionStore } from "@sdkwork/music-mp-core";
/** Session runtime wiring (named for parity with sibling mini roots): one global
 * session store shared by every API port instance. Clears on logout. */
export function createMusicMpSessionRuntime(initialAccessToken = ""): { session: MusicSessionStore; clearSession: () => void } {
  const session = createInMemoryMusicSessionStore(initialAccessToken);
  return { session, clearSession: () => session.clear() };
}
