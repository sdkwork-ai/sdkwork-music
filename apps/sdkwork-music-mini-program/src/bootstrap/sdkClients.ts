import { createInMemoryMusicSessionStore, type MusicApiPort, type MusicSessionStore } from "@sdkwork/music-mp-core";
import { createWeixinMusicApiPort } from "@sdkwork/music-mp-host";
import { MUSIC_MP_RUNTIME_ENV } from "./environment";
import { createDemoMusicApiPort } from "@sdkwork/music-mp-core";
import { getWxForPort } from "./wxProbe";

/** Builds the API port: WeChat-request adapter when a runtime API + session token exist,
 * demo fallback otherwise (and per-call fallback when the request fails). */
export function createMusicApiPort(session: MusicSessionStore = createInMemoryMusicSessionStore(MUSIC_MP_RUNTIME_ENV.SDKWORK_ACCESS_TOKEN)): MusicApiPort {
  const demo = createDemoMusicApiPort();
  const baseUrl = MUSIC_MP_RUNTIME_ENV.SDKWORK_APP_API_BASE_URL || MUSIC_MP_RUNTIME_ENV.SDKWORK_API_BASE_URL;
  const hasRuntime = getWxForPort() !== undefined && Boolean(session.getAccessToken()) && Boolean(baseUrl);
  if (!hasRuntime) return demo;
  const primary = createWeixinMusicApiPort({ baseUrl, session });
  return withDemoFallback(primary, demo);
}
function withDemoFallback(primary: MusicApiPort, fallback: MusicApiPort): MusicApiPort {
  const wrap = <T>(fn: (p: MusicApiPort) => Promise<T>): Promise<T> => primary ? fn(primary).catch(() => fn(fallback)) : fn(fallback);
  return {
    getHomeShelves: () => wrap((p) => p.getHomeShelves()),
    search: (q) => wrap((p) => p.search(q)),
    getSearchSuggestions: (q) => wrap((p) => p.getSearchSuggestions(q)),
    listTracks: () => wrap((p) => p.listTracks()),
    getTrack: (id) => wrap((p) => p.getTrack(id)),
    listArtists: () => wrap((p) => p.listArtists()),
    getArtist: (id) => wrap((p) => p.getArtist(id)),
    listPlaylists: () => wrap((p) => p.listPlaylists()),
    getPlaylist: (id) => wrap((p) => p.getPlaylist(id)),
    getPlaylistTracks: (id) => wrap((p) => p.getPlaylistTracks(id)),
    followPlaylist: (id, s) => wrap((p) => p.followPlaylist(id, s)),
    listCharts: () => wrap((p) => p.listCharts()),
    getChart: (id) => wrap((p) => p.getChart(id)),
    listLibraryItems: () => wrap((p) => p.listLibraryItems()),
    createLibraryItem: (t, i, s) => wrap((p) => p.createLibraryItem(t, i, s)),
    removeLibraryItem: (i) => wrap((p) => p.removeLibraryItem(i)),
    listListeningHistory: () => wrap((p) => p.listListeningHistory()),
    listDownloadEntitlements: () => wrap((p) => p.listDownloadEntitlements()),
    listComments: (rt, rid) => wrap((p) => p.listComments(rt, rid)),
    createComment: (input) => wrap((p) => p.createComment(input)),
    createContentReport: (rt, rid, rc) => wrap((p) => p.createContentReport(rt, rid, rc)),
    listStylePresets: () => wrap((p) => p.listStylePresets()),
    listProviderModels: () => wrap((p) => p.listProviderModels()),
    listGenerations: () => wrap((p) => p.listGenerations()),
    getGeneration: (id) => wrap((p) => p.getGeneration(id)),
    createGeneration: (input) => wrap((p) => p.createGeneration(input)),
    listNotifications: () => wrap((p) => p.listNotifications()),
    markNotificationRead: (id) => wrap((p) => p.markNotificationRead(id)),
    createPlaybackSession: (input) => wrap((p) => p.createPlaybackSession(input)),
    createPlayEvent: (input) => wrap((p) => p.createPlayEvent(input)),
  };
}
