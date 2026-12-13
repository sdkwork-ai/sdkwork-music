import type { CreateCommentInput, CreateGenerationInput, MusicAiGenerationNotification, MusicAiGenerationProviderModel, MusicAiGenerationTask, MusicAiStylePreset, MusicArtist, MusicChart, MusicChartEntry, MusicComment, MusicDownloadEntitlement, MusicHomeShelf, MusicListeningHistoryItem, MusicPlaybackSession, MusicPlaylist, MusicSearchResult, MusicSearchSuggestion, MusicTrack, MusicUserLibraryItem } from "../types/index";

/** Typed port mirroring the @sdkwork/music-app-sdk surface for the wx runtime.
 * Implemented by the WeChat-request adapter in mp-host (envelope unwrap, auth headers
 * from the session store, server-resolved tenant scope — never client-supplied)
 * and by the demo port in mp-core for DevTools preview without a backend. */
export interface MusicApiPort {
  getHomeShelves(): Promise<MusicHomeShelf[]>;
  search(q: string): Promise<MusicSearchResult[]>;
  getSearchSuggestions(q: string): Promise<MusicSearchSuggestion[]>;
  listTracks(): Promise<MusicTrack[]>;
  getTrack(trackId: string): Promise<MusicTrack>;
  listArtists(): Promise<MusicArtist[]>;
  getArtist(artistId: string): Promise<MusicArtist>;
  listPlaylists(): Promise<MusicPlaylist[]>;
  getPlaylist(playlistId: string): Promise<MusicPlaylist>;
  getPlaylistTracks(playlistId: string): Promise<MusicTrack[]>;
  followPlaylist(playlistId: string, source?: string): Promise<MusicUserLibraryItem>;
  listCharts(): Promise<MusicChart[]>;
  getChart(chartId: string): Promise<MusicChartEntry[]>;
  listLibraryItems(): Promise<MusicUserLibraryItem[]>;
  createLibraryItem(itemType: string, itemId: string, source?: string): Promise<MusicUserLibraryItem>;
  removeLibraryItem(itemId: string): Promise<void>;
  listListeningHistory(): Promise<MusicListeningHistoryItem[]>;
  listDownloadEntitlements(): Promise<MusicDownloadEntitlement[]>;
  listComments(resourceType: string, resourceId: string): Promise<MusicComment[]>;
  createComment(input: CreateCommentInput): Promise<MusicComment>;
  createContentReport(resourceType: string, resourceId: string, reasonCode: string): Promise<string>;
  listStylePresets(): Promise<MusicAiStylePreset[]>;
  listProviderModels(): Promise<MusicAiGenerationProviderModel[]>;
  listGenerations(): Promise<MusicAiGenerationTask[]>;
  getGeneration(generationId: string): Promise<MusicAiGenerationTask>;
  createGeneration(input: CreateGenerationInput): Promise<MusicAiGenerationTask>;
  listNotifications(): Promise<MusicAiGenerationNotification[]>;
  markNotificationRead(notificationId: string): Promise<void>;
  createPlaybackSession(input: { deviceId: string; currentTrackId: string; queue: string[]; playbackState?: string }): Promise<MusicPlaybackSession>;
  createPlayEvent(input: { trackId: string; durationSeconds?: number; playedSeconds?: number; source?: string }): Promise<string>;
}
export function trackTitle(t: MusicTrack | undefined, fallback: string): string { return t?.title ?? fallback; }
