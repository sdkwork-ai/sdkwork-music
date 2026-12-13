import type { MusicApiPort } from "@sdkwork/music-mp-core";
import type { MusicSessionStore, SdkWorkApiResponse } from "@sdkwork/music-mp-core";
import { getWx } from "./wx";

/** wx.request adapter implementing MusicApiPort against /app/v3/api.
 * Unwraps SdkWorkApiResponse {code,data,traceId}; sends Authorization + Access-Token
 * from the session store. Tenant/organization scope is server-resolved from the
 * credential — this adapter never sends tenant headers or tenant parameters. */
export function createWeixinMusicApiPort(options: { baseUrl: string; session: MusicSessionStore }): MusicApiPort {
  const base = options.baseUrl.replace(/\/+$/u, "");
  async function call<T>(method: string, path: string, data?: unknown): Promise<T> {
    const api = getWx();
    if (!api) throw new Error("wx.request is unavailable");
    const token = options.session.getAccessToken();
    const header: Record<string, string> = { "content-type": "application/json" };
    if (token) { header.Authorization = `Bearer ${token}`; header["Access-Token"] = token; }
    const envelope = await new Promise<SdkWorkApiResponse<T>>((resolve, reject) => {
      api.request({
        url: `${base}${path}`, method, data, header, timeout: 15000,
        success: (res) => {
          const body = res.data as SdkWorkApiResponse<T> | undefined;
          if (res.statusCode >= 200 && res.statusCode < 300 && body && typeof body === "object" && "data" in body) resolve(body);
          else reject(new Error(`Music API ${method} ${path} failed with HTTP ${res.statusCode}`));
        },
        fail: (err) => reject(new Error(err.errMsg ?? `Music API ${method} ${path} failed`)),
      });
    });
    if (envelope.code !== 0) throw new Error(`Music API ${path} returned code ${envelope.code} (${envelope.traceId})`);
    return envelope.data;
  }
  function list<T>(path: string): Promise<T[]> { return call<{ items?: T[] }>("GET", path).then((d) => d.items ?? []); }
  function item<T>(path: string): Promise<T> { return call<{ item?: T }>("GET", path).then((d) => { if (!d.item) throw new Error(`Music API ${path} returned no item`); return d.item; }); }
  return {
    getHomeShelves: () => list("/app/v3/api/music/home/shelves?page=0&page_size=20"),
    search: (q) => list(`/app/v3/api/music/search?q=${encodeURIComponent(q)}&page=0&page_size=20`),
    getSearchSuggestions: (q) => list(`/app/v3/api/music/search/suggestions?q=${encodeURIComponent(q)}`),
    listTracks: () => list("/app/v3/api/music/tracks?page=0&page_size=20"),
    getTrack: (id) => item(`/app/v3/api/music/tracks/${encodeURIComponent(id)}`),
    listArtists: () => list("/app/v3/api/music/artists?page=0&page_size=20"),
    getArtist: (id) => item(`/app/v3/api/music/artists/${encodeURIComponent(id)}`),
    listPlaylists: () => list("/app/v3/api/music/playlists?page=0&page_size=20"),
    getPlaylist: (id) => item(`/app/v3/api/music/playlists/${encodeURIComponent(id)}`),
    getPlaylistTracks: (id) => list(`/app/v3/api/music/playlists/${encodeURIComponent(id)}/tracks?page=0&page_size=50`),
    followPlaylist: async (id, source) => (await call<{ item?: Awaited<ReturnType<MusicApiPort["followPlaylist"]>> }>("POST", `/app/v3/api/music/playlists/${encodeURIComponent(id)}/follow`, { source: source ?? "follow" })).item ?? ({ id, itemType: "playlist", itemId: id } as Awaited<ReturnType<MusicApiPort["followPlaylist"]>>),
    listCharts: () => list("/app/v3/api/music/charts?page=0&page_size=20"),
    getChart: (id) => list(`/app/v3/api/music/charts/${encodeURIComponent(id)}?page=0&page_size=100`),
    listLibraryItems: () => list("/app/v3/api/music/library/items?page=0&page_size=50"),
    createLibraryItem: async (itemType, itemId, source) => (await call<{ item?: Awaited<ReturnType<MusicApiPort["createLibraryItem"]>> }>("POST", "/app/v3/api/music/library/items", { itemType, itemId, source: source ?? "like" })).item ?? ({ id: itemId, itemType, itemId } as Awaited<ReturnType<MusicApiPort["createLibraryItem"]>>),
    removeLibraryItem: async (id) => { await call("DELETE", `/app/v3/api/music/library/items/${encodeURIComponent(id)}`); },
    listListeningHistory: () => list("/app/v3/api/music/listening_history?page=0&page_size=50"),
    listDownloadEntitlements: () => list("/app/v3/api/music/downloads/entitlements?page=0&page_size=50"),
    listComments: (rt, rid) => list(`/app/v3/api/music/comments?resourceType=${encodeURIComponent(rt)}&resourceId=${encodeURIComponent(rid)}&page=0&page_size=50`),
    createComment: async (input) => (await call<{ item?: Awaited<ReturnType<MusicApiPort["createComment"]>> }>("POST", "/app/v3/api/music/comments", input)).item ?? ({ id: "", ...input } as Awaited<ReturnType<MusicApiPort["createComment"]>>),
    createContentReport: async (resourceType, resourceId, reasonCode) => { const d = await call<{ resourceId?: string }>("POST", "/app/v3/api/music/content_reports", { resourceType, resourceId, reasonCode }); return d.resourceId ?? ""; },
    listStylePresets: () => list("/app/v3/api/music/generations/style_presets?page=0&page_size=50"),
    listProviderModels: () => list("/app/v3/api/music/generations/provider_models?page=0&page_size=50"),
    listGenerations: () => list("/app/v3/api/music/generations?page=0&page_size=50"),
    getGeneration: (id) => item(`/app/v3/api/music/generations/${encodeURIComponent(id)}`),
    createGeneration: async (input) => (await call<{ item?: Awaited<ReturnType<MusicApiPort["createGeneration"]>> }>("POST", "/app/v3/api/music/generations", input)).item ?? ({ id: "", ...input } as Awaited<ReturnType<MusicApiPort["createGeneration"]>>),
    listNotifications: () => list("/app/v3/api/music/generations/notifications?page=0&page_size=50"),
    markNotificationRead: async (id) => { await call("PATCH", `/app/v3/api/music/generations/notifications/${encodeURIComponent(id)}`, { status: "read" }); },
    createPlaybackSession: async (input) => (await call<{ item?: Awaited<ReturnType<MusicApiPort["createPlaybackSession"]>> }>("POST", "/app/v3/api/music/playback/sessions", input)).item ?? ({ id: "", ...input } as Awaited<ReturnType<MusicApiPort["createPlaybackSession"]>>),
    createPlayEvent: async (input) => { const d = await call<{ resourceId?: string }>("POST", "/app/v3/api/music/play_events", input); return d.resourceId ?? ""; },
  };
}
