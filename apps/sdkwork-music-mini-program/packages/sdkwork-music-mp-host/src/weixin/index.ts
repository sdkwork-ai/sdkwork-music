import type { MusicHostAdapters, MusicHostOutcome } from "../host/index";
import { getWx, normalizeHostError } from "./wx";

export function createWeixinHostAdapters(): MusicHostAdapters {
  const capabilities = new Set(["platformLogin", "secureStorage", "share", "networkStatus", "haptics", "navigation"]);
  return {
    capabilities,
    hasCapability: (c) => capabilities.has(c),
    async platformLogin(): Promise<MusicHostOutcome<string>> {
      const api = getWx();
      if (!api) return { ok: false, error: { code: "unsupported", message: "WeChat login is unavailable" } };
      try {
        const result = await api.login({ timeout: 10000 });
        const code = (result.code ?? "").trim();
        if (!code) return { ok: false, error: { code: "invalid-state", message: "WeChat login returned no code" } };
        return { ok: true, value: code };
      } catch (error) { return { ok: false, error: normalizeHostError(error) }; }
    },
    async share(input) {
      const api = getWx();
      if (!api?.shareAppMessage) return { ok: false, error: { code: "unsupported", message: "Share is unavailable" } };
      api.shareAppMessage({ title: input.title, path: input.path });
      return { ok: true, value: true };
    },
    async getNetworkStatus() {
      const api = getWx();
      if (!api) return { ok: false, error: { code: "unsupported", message: "Network status is unavailable" } };
      return new Promise<MusicHostOutcome<boolean>>((resolve) => {
        api.getNetworkType({ success: (res) => resolve({ ok: true, value: res.networkType !== "none" }), fail: () => resolve({ ok: false, error: { code: "unavailable", message: "Network status unavailable" } }) });
      });
    },
    haptics() { const api = getWx(); if (!api) return { ok: false, error: { code: "unsupported", message: "Haptics unavailable" } }; api.vibrateShort({ type: "light" }); return { ok: true, value: true }; },
    navigateTo(path) { const api = getWx(); if (!api) return { ok: false, error: { code: "unsupported", message: "Navigation unavailable" } }; api.navigateTo({ url: path.startsWith("/") ? path : `/${path}` }); return { ok: true, value: true }; },
    navigateBack() { const api = getWx(); if (!api) return { ok: false, error: { code: "unsupported", message: "Navigation unavailable" } }; api.navigateBack({ delta: 1 }); return { ok: true, value: true }; },
    reLaunch(path) { const api = getWx(); if (!api) return { ok: false, error: { code: "unsupported", message: "Navigation unavailable" } }; api.reLaunch({ url: path.startsWith("/") ? path : `/${path}` }); return { ok: true, value: true }; },
    stopPullDownRefresh() { getWx()?.stopPullDownRefresh(); },
  };
}
export function createWeixinSecureStorage() {
  return {
    get(key: string): string | null { const v = getWx()?.getStorageSync(key); return typeof v === "string" ? v : null; },
    set(key: string, value: string): void { getWx()?.setStorageSync(key, value); },
    remove(key: string): void { getWx()?.removeStorageSync(key); },
  };
}
