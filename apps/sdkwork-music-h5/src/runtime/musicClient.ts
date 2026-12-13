import { createClient, type SdkworkAppClient } from '@sdkwork/music-app-sdk';
import { resolveBaseUrlWithAlignProtocol } from '@sdkwork/sdk-common';
import type {
  MusicAiGenerationNotification,
  MusicAiGenerationNotificationCommand,
  MusicAiGenerationProvider,
  MusicAiGenerationProviderEvent,
  MusicAiGenerationProviderModel,
  MusicAiGenerationTask,
  MusicAiGenerationTaskCommand,
  MusicAiPromptTemplate,
  MusicAiStylePreset,
  MusicAlbum,
  MusicArtist,
  MusicChart,
  MusicChartEntry,
  MusicComment,
  MusicCommentCommand,
  MusicContentReport,
  MusicContentReportCommand,
  MusicDownloadEntitlement,
  MusicHomeShelf,
  MusicLibraryItemCommand,
  MusicListeningHistoryItem,
  MusicPlaybackSession,
  MusicPlaybackSessionCommand,
  MusicPlayEventCommand,
  MusicPlaylist,
  MusicPlaylistFollowCommand,
  MusicPlaylistTrackCommand,
  MusicRecommendationFeedback,
  MusicRecommendationFeedbackCommand,
  MusicSearchResult,
  MusicSearchSuggestion,
  MusicTrack,
  MusicUserLibraryItem,
} from '../types/music';

// Single-call §6.3 resolution: the explicit Vite override wins as a candidate
// and the returned origin always follows the page scheme.
const API_BASE_URL = resolveBaseUrlWithAlignProtocol({
  baseUrls: import.meta.env.VITE_API_BASE_URL || undefined,
}).url;

let musicClient: SdkworkAppClient | null = null;

/**
 * SDK client construction and HTTP dispatch belong at the runtime/bootstrap
 * layer, not in the service layer. The music service consumes these functions
 * instead of building URLs or calling fetch itself. The caller's tenant and
 * organization are resolved by the server from the verified credential, so
 * this client never sends tenantId/organizationId.
 */
function getMusicClient(): SdkworkAppClient {
  if (!musicClient) {
    const injected = (
      globalThis as unknown as Record<string, unknown>
    ).__SDKWORK_CREDENTIAL_ENTRY_BOOTSTRAP_ACCESS_TOKEN__;
    musicClient = createClient({
      baseUrl: API_BASE_URL,
      accessToken: typeof injected === 'string' && injected ? injected : '',
    });
  }
  return musicClient;
}

function music() {
  return getMusicClient().music;
}

export function newIdempotencyKey(prefix: string): string {
  const uuid =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${uuid}`;
}

// --- Home / search ---------------------------------------------------------

export async function listHomeShelves(
  cursor?: string,
  pageSize?: number,
): Promise<MusicHomeShelf[]> {
  const result = await music().home.shelves.list({ cursor, pageSize });
  return result.items;
}

export async function listSearch(
  q: string,
  type_?: string,
  pageSize?: number,
): Promise<MusicSearchResult[]> {
  const result = await music().search.list({ q, type_, pageSize });
  return result.items;
}

export async function listSearchSuggestions(
  type_?: string,
  pageSize?: number,
): Promise<MusicSearchSuggestion[]> {
  const result = await music().search.suggestions.list({ type_, pageSize });
  return result.items;
}

// --- Catalog ---------------------------------------------------------------

export async function listTracks(params?: {
  artistId?: string;
  albumId?: string;
  q?: string;
  status?: string;
}): Promise<MusicTrack[]> {
  const result = await music().tracks.list(params);
  return result.items;
}

export async function listArtists(params?: {
  q?: string;
  status?: string;
}): Promise<MusicArtist[]> {
  const result = await music().artists.list(params);
  return result.items;
}

export async function listAlbums(params?: {
  artistId?: string;
  q?: string;
  status?: string;
}): Promise<MusicAlbum[]> {
  const result = await music().albums.list(params);
  return result.items;
}

export async function listPlaylists(params?: {
  q?: string;
  status?: string;
}): Promise<MusicPlaylist[]> {
  const result = await music().playlists.list(params);
  return result.items;
}

export async function listCharts(params?: {
  q?: string;
  status?: string;
}): Promise<MusicChart[]> {
  const result = await music().charts.list(params);
  return result.items;
}

export async function listChartEntries(
  chartId: string,
  pageSize?: number,
): Promise<MusicChartEntry[]> {
  const result = await music().charts.entries.list(chartId, { pageSize });
  return result.items;
}

// --- Library / playlists ---------------------------------------------------

export async function listLibraryItems(
  itemType?: string,
  pageSize?: number,
): Promise<MusicUserLibraryItem[]> {
  const result = await music().library.items.list({ itemType, pageSize });
  return result.items;
}

export async function createLibraryItem(
  body: MusicLibraryItemCommand,
): Promise<MusicUserLibraryItem> {
  return music().library.items.create(body, {
    idempotencyKey: newIdempotencyKey('library-create'),
  });
}

export async function deleteLibraryItem(itemId: string): Promise<void> {
  await music().library.items.delete(itemId);
}

export async function createPlaylistTrack(
  playlistId: string,
  body: MusicPlaylistTrackCommand,
): Promise<void> {
  await music().playlists.tracks.create(playlistId, body, {
    idempotencyKey: newIdempotencyKey('playlist-track-create'),
  });
}

export async function deletePlaylistTrack(
  playlistId: string,
  trackId: string,
): Promise<void> {
  await music().playlists.tracks.delete(playlistId, trackId);
}

export async function createPlaylistFollow(
  playlistId: string,
  body: MusicPlaylistFollowCommand = {},
): Promise<void> {
  await music().playlists.follow.create(playlistId, body, {
    idempotencyKey: newIdempotencyKey('playlist-follow-create'),
  });
}

export async function deletePlaylistFollow(playlistId: string): Promise<void> {
  await music().playlists.follow.delete(playlistId);
}

// --- Social / feedback -----------------------------------------------------

export async function listComments(
  resourceType: string,
  resourceId: string,
  pageSize?: number,
): Promise<MusicComment[]> {
  const result = await music().comments.list({ resourceType, resourceId, pageSize });
  return result.items;
}

export async function createComment(body: MusicCommentCommand): Promise<MusicComment> {
  return music().comments.create(body, {
    idempotencyKey: newIdempotencyKey('comment-create'),
  });
}

export async function createContentReport(
  body: MusicContentReportCommand,
): Promise<MusicContentReport> {
  return music().contentReports.create(body, {
    idempotencyKey: newIdempotencyKey('content-report-create'),
  });
}

export async function createRecommendationFeedback(
  body: MusicRecommendationFeedbackCommand,
): Promise<MusicRecommendationFeedback> {
  return music().recommendation.feedback.create(body, {
    idempotencyKey: newIdempotencyKey('feedback-create'),
  });
}

// --- Downloads / playback --------------------------------------------------

export async function listDownloadEntitlements(
  status?: string,
  pageSize?: number,
): Promise<MusicDownloadEntitlement[]> {
  const result = await music().downloads.entitlements.list({ status, pageSize });
  return result.items;
}

export async function listPlaybackSessions(
  deviceId?: string,
  pageSize?: number,
): Promise<MusicPlaybackSession[]> {
  const result = await music().playback.sessions.list({ deviceId, pageSize });
  return result.items;
}

export async function createPlaybackSession(
  body: MusicPlaybackSessionCommand,
): Promise<MusicPlaybackSession> {
  return music().playback.sessions.create(body, {
    idempotencyKey: newIdempotencyKey('playback-session-create'),
  });
}

export async function updatePlaybackSession(
  sessionId: string,
  body: MusicPlaybackSessionCommand,
): Promise<MusicPlaybackSession> {
  return music().playback.sessions.update(sessionId, body);
}

export async function listListeningHistory(
  pageSize?: number,
): Promise<MusicListeningHistoryItem[]> {
  const result = await music().listeningHistory.list({ pageSize });
  return result.items;
}

export async function createPlayEvent(
  body: MusicPlayEventCommand,
): Promise<MusicListeningHistoryItem> {
  return music().playEvents.create(body, {
    idempotencyKey: newIdempotencyKey('play-event-create'),
  });
}

// --- Generations -----------------------------------------------------------

export async function listGenerations(
  status?: string,
  pageSize?: number,
): Promise<MusicAiGenerationTask[]> {
  const result = await music().generations.list({ status, pageSize });
  return result.items;
}

export async function createGeneration(
  body: MusicAiGenerationTaskCommand,
  idempotencyKey?: string,
): Promise<MusicAiGenerationTask> {
  return music().generations.create(body, {
    idempotencyKey: idempotencyKey ?? newIdempotencyKey('generation-create'),
  });
}

export async function retrieveGeneration(
  generationId: string,
): Promise<MusicAiGenerationTask> {
  return music().generations.retrieve(generationId);
}

export async function listGenerationEvents(
  generationId: string,
  pageSize?: number,
): Promise<MusicAiGenerationProviderEvent[]> {
  const result = await music().generations.events.list(generationId, { pageSize });
  return result.items;
}

export async function listStylePresets(
  status?: string,
  pageSize?: number,
): Promise<MusicAiStylePreset[]> {
  const result = await music().generations.stylePresets.list({ status, pageSize });
  return result.items;
}

export async function listPromptTemplates(
  status?: string,
  pageSize?: number,
): Promise<MusicAiPromptTemplate[]> {
  const result = await music().generations.promptTemplates.list({ status, pageSize });
  return result.items;
}

export async function listGenerationProviders(
  status?: string,
  pageSize?: number,
): Promise<MusicAiGenerationProvider[]> {
  const result = await music().generations.providers.list({ status, pageSize });
  return result.items;
}

export async function listGenerationProviderModels(params?: {
  providerCode?: string;
  status?: string;
  pageSize?: number;
}): Promise<MusicAiGenerationProviderModel[]> {
  const result = await music().generations.providerModels.list(params);
  return result.items;
}

export async function listGenerationNotifications(
  status?: string,
  pageSize?: number,
): Promise<MusicAiGenerationNotification[]> {
  const result = await music().generations.notifications.list({ status, pageSize });
  return result.items;
}

export async function updateGenerationNotification(
  notificationId: string,
  body: MusicAiGenerationNotificationCommand,
): Promise<MusicAiGenerationNotification> {
  return music().generations.notifications.update(notificationId, body);
}
