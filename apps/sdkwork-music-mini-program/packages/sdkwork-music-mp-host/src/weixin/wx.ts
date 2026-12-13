/** Minimal wx surface used by mp-host only. Feature packages never see platform globals. */
import type { MusicHostError } from "../host/index";
export interface MusicWxRequestOptions { url: string; method: string; data?: unknown; header: Record<string, string>; timeout?: number; success: (res: { data: unknown; statusCode: number; header: Record<string, string> }) => void; fail: (err: { errMsg?: string }) => void; }
export interface MusicWxApi {
  login(options: { timeout: number }): Promise<{ code?: string }>;
  request(options: MusicWxRequestOptions): void;
  getStorageSync(key: string): unknown;
  setStorageSync(key: string, value: string): void;
  removeStorageSync(key: string): void;
  shareAppMessage?(input: Record<string, string>): void;
  getNetworkType(options: { success: (res: { networkType: string }) => void; fail: (err: unknown) => void }): void;
  vibrateShort(options?: { type?: string }): void;
  navigateTo(options: { url: string }): void;
  navigateBack(options: { delta: number }): void;
  reLaunch(options: { url: string }): void;
  stopPullDownRefresh(): void;
  setNavigationBarTitle(options: { title: string }): void;
  getSystemInfoSync(): { language?: string };
}
declare const wx: MusicWxApi | undefined;
export function getWx(): MusicWxApi | undefined { return typeof wx !== "undefined" ? wx : undefined; }
export function normalizeHostError(error: unknown): MusicHostError {
  const message = error instanceof Error ? error.message : String(error);
  if (/cancel/iu.test(message)) return { code: "cancelled", message };
  return { code: "unavailable", message };
}
