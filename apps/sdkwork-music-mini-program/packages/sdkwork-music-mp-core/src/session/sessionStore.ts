export interface MusicSessionSnapshot { accessToken: string; refreshToken?: string; }
/** Token/session store contract. Clearing it is part of logout/account-switch handling. */
export interface MusicSessionStore {
  getAccessToken(): string;
  getRefreshToken(): string | undefined;
  setTokens(snapshot: MusicSessionSnapshot): void;
  clear(): void;
}
export function createInMemoryMusicSessionStore(initialAccessToken = ""): MusicSessionStore {
  let snapshot: MusicSessionSnapshot = { accessToken: initialAccessToken };
  return {
    getAccessToken: () => snapshot.accessToken,
    getRefreshToken: () => snapshot.refreshToken,
    setTokens: (next) => { snapshot = { ...next }; },
    clear: () => { snapshot = { accessToken: "" }; },
  };
}
export function formatDurationSeconds(seconds: number | undefined): string {
  if (seconds === undefined || !Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60); const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
