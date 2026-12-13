export type MusicHostErrorCode = "unsupported" | "permission-denied" | "unavailable" | "cancelled" | "invalid-state";
export interface MusicHostError { code: MusicHostErrorCode; message: string; }
export type MusicHostOutcome<T> = { ok: true; value: T } | { ok: false; error: MusicHostError };
export interface MusicHostAdapters {
  readonly capabilities: ReadonlySet<string>;
  hasCapability(capability: string): boolean;
  platformLogin(): Promise<MusicHostOutcome<string>>;
  share(input: { title: string; path: string }): Promise<MusicHostOutcome<boolean>>;
  getNetworkStatus(): Promise<MusicHostOutcome<boolean>>;
  haptics(): MusicHostOutcome<boolean>;
  navigateTo(path: string): MusicHostOutcome<boolean>;
  navigateBack(): MusicHostOutcome<boolean>;
  reLaunch(path: string): MusicHostOutcome<boolean>;
  stopPullDownRefresh(): void;
}
