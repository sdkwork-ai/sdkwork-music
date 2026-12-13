/**
 * Runtime bundle entry. scripts/build-runtime.mjs compiles this module into
 * src/runtime/music-app.js (self-contained CommonJS). Pages require that bundle,
 * never workspace packages. app.json is derived from composeMusicMpAppJson here.
 */
import { MUSIC_MP_ROUTE_CONTRIBUTIONS } from "@sdkwork/music-mp-core";
import { resolveMusicMpLocale, resolveMusicMpMessage } from "@sdkwork/music-mp-commons";
import { loadArtistPageData as loadArtistPageDataPort, loadChartPageData as loadChartPageDataPort, loadHomePageData as loadHomePageDataPort, loadSearchPageData as loadSearchPageDataPort } from "@sdkwork/music-mp-discovery";
import { loadCreatePageOptions as loadCreatePageOptionsPort, loadGenerationPageData as loadGenerationPageDataPort, submitGeneration as submitGenerationWithPort, type MusicCreateFormState } from "@sdkwork/music-mp-create";
import { buildCommentPayload, buildFollowPayload, buildLikePayload, loadLibraryPageData as loadLibraryPageDataPort, loadNotificationsPageData as loadNotificationsPageDataPort, loadPlaylistPageData as loadPlaylistPageDataPort, loadProfilePageData as loadProfilePageDataPort } from "@sdkwork/music-mp-library";
import { loadTrackPageData as loadTrackPageDataPort } from "@sdkwork/music-mp-player";
import { createWeixinHostAdapters } from "@sdkwork/music-mp-host";
import { createMusicApiPort } from "./sdkClients";
import { createMusicMpSessionRuntime } from "./iamRuntime";
import { MUSIC_MP_IMPLEMENTED_ROUTE_IDS, MUSIC_MP_TAB_BAR, composeMusicMpAppJson as composeFromShell } from "@sdkwork/music-mp-shell";

export { MUSIC_MP_ROUTE_CONTRIBUTIONS, MUSIC_MP_IMPLEMENTED_ROUTE_IDS, MUSIC_MP_TAB_BAR };
export { resolveMusicMpMessage };

export function composeMusicMpAppJsonProjection() { return composeFromShell(MUSIC_MP_ROUTE_CONTRIBUTIONS, MUSIC_MP_IMPLEMENTED_ROUTE_IDS); }
export const composeMusicMpAppJson = composeMusicMpAppJsonProjection;

export interface MusicMpRuntime {
  api: ReturnType<typeof createMusicApiPort>;
  session: ReturnType<typeof createMusicMpSessionRuntime>["session"];
  clearSession: () => void;
  host: ReturnType<typeof createWeixinHostAdapters>;
  locale: string;
  loadPageData(pageKind: string, params?: Record<string, string>, form?: MusicCreateFormState): Promise<unknown>;
  stopPullDownRefresh(): void;
}
let cached: MusicMpRuntime | undefined;
export function createMusicMpRuntime(): MusicMpRuntime {
  if (cached) return cached;
  const language = (globalThis as { wx?: { getSystemInfoSync?: () => { language?: string } } }).wx?.getSystemInfoSync?.().language;
  const locale = resolveMusicMpLocale(language);
  const { session, clearSession } = createMusicMpSessionRuntime();
  const api = createMusicApiPort(session);
  const host = createWeixinHostAdapters();
  const runtime: MusicMpRuntime = {
    api, session, clearSession, host, locale,
    stopPullDownRefresh: () => host.stopPullDownRefresh(),
    async loadPageData(pageKind, params = {}, form) {
      switch (pageKind) {
        case "home": return loadHomePageDataPort(api);
        case "search": return loadSearchPageDataPort(api, params.q ?? "");
        case "discover": return loadSearchPageDataPort(api, params.q ?? "");
        case "chart": return loadChartPageDataPort(api, params.chartId);
        case "artist": return loadArtistPageDataPort(api, params.artistId);
        case "create": return loadCreatePageOptionsPort(api);
        case "generation": return loadGenerationPageDataPort(api, params.generationId);
        case "library": return loadLibraryPageDataPort(api);
        case "playlist": return loadPlaylistPageDataPort(api, params.playlistId);
        case "profile": return loadProfilePageDataPort(api);
        case "notifications": return loadNotificationsPageDataPort(api);
        case "track": return loadTrackPageDataPort(api, params.trackId);
        default: return loadHomePageDataPort(api);
      }
    },
  };
  cached = runtime;
  return runtime;
}
export function getMusicMpRuntime(): MusicMpRuntime { return createMusicMpRuntime(); }
export async function loadHomePageData() { return loadHomePageDataPort(createMusicMpRuntime().api); }
export async function loadSearchPageData(q = "") { return loadSearchPageDataPort(createMusicMpRuntime().api, q); }
export async function loadDiscoverPageData(q = "") { return loadSearchPageDataPort(createMusicMpRuntime().api, q); }
export async function loadChartPageData(chartId?: string) { return loadChartPageDataPort(createMusicMpRuntime().api, chartId); }
export async function loadArtistPageData(artistId?: string) { return loadArtistPageDataPort(createMusicMpRuntime().api, artistId); }
export async function loadCreatePageOptions() { return loadCreatePageOptionsPort(createMusicMpRuntime().api); }
export async function submitGeneration(form: MusicCreateFormState) { return submitGenerationWithPort(createMusicMpRuntime().api, form); }
export async function loadGenerationPageData(generationId?: string) { return loadGenerationPageDataPort(createMusicMpRuntime().api, generationId); }
export async function loadLibraryPageData() { return loadLibraryPageDataPort(createMusicMpRuntime().api); }
export async function loadPlaylistPageData(playlistId?: string) { return loadPlaylistPageDataPort(createMusicMpRuntime().api, playlistId); }
export async function loadProfilePageData() { return loadProfilePageDataPort(createMusicMpRuntime().api); }
export async function loadNotificationsPageData() { return loadNotificationsPageDataPort(createMusicMpRuntime().api); }
export async function loadTrackPageData(trackId?: string) { return loadTrackPageDataPort(createMusicMpRuntime().api, trackId); }
export async function postComment(resourceType: string, resourceId: string, body: string) { return createMusicMpRuntime().api.createComment(buildCommentPayload(resourceType, resourceId, body)); }
export async function toggleLike(itemType: string, itemId: string) { return createMusicMpRuntime().api.createLibraryItem(itemType, itemId, buildLikePayload(itemType, itemId).source); }
export async function followPlaylist(playlistId: string) { return createMusicMpRuntime().api.followPlaylist(playlistId, buildFollowPayload("playlist", playlistId).source); }
