import { musicApi } from '../runtime/musicClient';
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
  MusicRecommendationFeedback,
  MusicRecommendationFeedbackCommand,
  MusicSearchResult,
  MusicSearchSuggestion,
  MusicTrack,
  MusicUserLibraryItem,
} from '../types/music';
import { newIdempotencyKey } from '../utils/music';
import {
  DEMO_ALBUMS,
  DEMO_ARTISTS,
  DEMO_CHARTS,
  DEMO_CHART_ENTRIES,
  DEMO_COMMENTS,
  DEMO_ENTITLEMENTS,
  DEMO_EVENTS,
  DEMO_GENERATIONS,
  DEMO_HISTORY,
  DEMO_LIBRARY,
  DEMO_NOTIFICATIONS,
  DEMO_PLAYLISTS,
  DEMO_PROVIDER_MODELS,
  DEMO_PROVIDERS,
  DEMO_PROMPT_TEMPLATES,
  DEMO_SESSIONS,
  DEMO_SHELVES,
  DEMO_STYLE_PRESETS,
  DEMO_SUGGESTIONS,
  DEMO_TRACKS,
  demoSearchResults,
  demoVariants,
} from './demoData';

const TENANT = '100001';
const USER = 'demo-user';

/**
 * Try the real SDK first; fall back to consistent demo data on any error so
 * the app works before a backend is running. int64 ids stay strings.
 */
class MusicService {
  async getHomeShelves(cursor?: string, pageSize?: number): Promise<MusicHomeShelf[]> {
    try {
      const result = await musicApi().home.shelves.list({ cursor, pageSize });
      return result.items;
    } catch {
      return DEMO_SHELVES;
    }
  }

  async search(q: string, type?: string): Promise<MusicSearchResult[]> {
    try {
      const result = await musicApi().search.list({ q, type_: type, pageSize: 50 });
      return result.items;
    } catch {
      return demoSearchResults(q, type);
    }
  }

  async listSearchSuggestions(type?: string): Promise<MusicSearchSuggestion[]> {
    try {
      const result = await musicApi().search.suggestions.list({ type_: type, pageSize: 20 });
      return result.items;
    } catch {
      return type ? DEMO_SUGGESTIONS.filter((s) => s.suggestionType === type) : DEMO_SUGGESTIONS;
    }
  }

  async listTracks(params?: { artistId?: string; albumId?: string; q?: string; status?: string }): Promise<MusicTrack[]> {
    try {
      const result = await musicApi().tracks.list(params);
      return result.items;
    } catch {
      return DEMO_TRACKS.filter((t) =>
        (!params?.artistId || t.artistId === params.artistId) &&
        (!params?.albumId || t.albumId === params.albumId) &&
        (!params?.q || t.title.toLowerCase().includes(params.q.toLowerCase()) || (t.artistName ?? '').toLowerCase().includes(params.q.toLowerCase())) &&
        (!params?.status || t.status === params.status),
      );
    }
  }

  async listArtists(q?: string): Promise<MusicArtist[]> {
    try {
      const result = await musicApi().artists.list({ q });
      return result.items;
    } catch {
      return q ? DEMO_ARTISTS.filter((a) => a.name.toLowerCase().includes(q.toLowerCase())) : DEMO_ARTISTS;
    }
  }

  async listAlbums(params?: { artistId?: string; q?: string }): Promise<MusicAlbum[]> {
    try {
      const result = await musicApi().albums.list(params);
      return result.items;
    } catch {
      return DEMO_ALBUMS.filter((a) =>
        (!params?.artistId || a.artistId === params.artistId) &&
        (!params?.q || a.title.toLowerCase().includes(params.q.toLowerCase())),
      );
    }
  }

  async listPlaylists(q?: string): Promise<MusicPlaylist[]> {
    try {
      const result = await musicApi().playlists.list({ q });
      return result.items;
    } catch {
      return q ? DEMO_PLAYLISTS.filter((p) => p.title.toLowerCase().includes(q.toLowerCase())) : DEMO_PLAYLISTS;
    }
  }

  async listCharts(q?: string, status?: string): Promise<MusicChart[]> {
    try {
      const result = await musicApi().charts.list({ q, status });
      return result.items;
    } catch {
      return DEMO_CHARTS.filter((c) => (!q || c.title.toLowerCase().includes(q.toLowerCase())) && (!status || c.status === status));
    }
  }

  async listChartEntries(chartId: string): Promise<MusicChartEntry[]> {
    try {
      const result = await musicApi().charts.entries.list(chartId, { pageSize: 50 });
      return result.items;
    } catch {
      return DEMO_CHART_ENTRIES.filter((e) => e.chartId === chartId || chartId === 'chart-1');
    }
  }

  async listLibraryItems(itemType?: string): Promise<MusicUserLibraryItem[]> {
    try {
      const result = await musicApi().library.items.list({ itemType, pageSize: 50 });
      return result.items;
    } catch {
      return itemType ? DEMO_LIBRARY.filter((i) => i.itemType === itemType) : DEMO_LIBRARY;
    }
  }

  async createLibraryItem(body: MusicLibraryItemCommand): Promise<MusicUserLibraryItem> {
    try {
      return await musicApi().library.items.create(body, { idempotencyKey: newIdempotencyKey() });
    } catch {
      return { id: `lib-${newIdempotencyKey()}`, tenantId: TENANT, userId: USER, ...body };
    }
  }

  async deleteLibraryItem(itemId: string): Promise<void> {
    try {
      await musicApi().library.items.delete(itemId);
    } catch {
      /* demo mode: removal is reflected locally by the page */
    }
  }

  async addTrackToPlaylist(playlistId: string, trackId: string, position?: number): Promise<void> {
    try {
      await musicApi().playlists.tracks.create(playlistId, { trackId, position }, { idempotencyKey: newIdempotencyKey() });
    } catch {
      /* demo fallback */
    }
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<void> {
    try {
      await musicApi().playlists.tracks.delete(playlistId, trackId);
    } catch {
      /* demo fallback */
    }
  }

  async followPlaylist(playlistId: string): Promise<void> {
    try {
      await musicApi().playlists.follow.create(playlistId, { source: 'pc_web' }, { idempotencyKey: newIdempotencyKey() });
    } catch {
      /* demo fallback */
    }
  }

  async unfollowPlaylist(playlistId: string): Promise<void> {
    try {
      await musicApi().playlists.follow.delete(playlistId);
    } catch {
      /* demo fallback */
    }
  }

  async listComments(resourceType: string, resourceId: string): Promise<MusicComment[]> {
    try {
      const result = await musicApi().comments.list({ resourceType, resourceId, pageSize: 50 });
      return result.items;
    } catch {
      return DEMO_COMMENTS.filter((c) => c.resourceType === resourceType && c.resourceId === resourceId);
    }
  }

  async createComment(body: MusicCommentCommand): Promise<MusicComment> {
    try {
      return await musicApi().comments.create(body, { idempotencyKey: newIdempotencyKey() });
    } catch {
      return {
        id: `comment-${newIdempotencyKey()}`,
        tenantId: TENANT,
        userId: USER,
        resourceType: body.resourceType,
        resourceId: body.resourceId,
        parentCommentId: body.parentCommentId,
        body: body.body,
        moderationStatus: 'approved',
        likeCount: 0,
        createdAt: new Date().toISOString(),
      };
    }
  }

  async createContentReport(body: MusicContentReportCommand): Promise<MusicContentReport> {
    try {
      return await musicApi().contentReports.create(body, { idempotencyKey: newIdempotencyKey() });
    } catch {
      return {
        id: `report-${newIdempotencyKey()}`,
        tenantId: TENANT,
        reporterUserId: USER,
        resourceType: body.resourceType,
        resourceId: body.resourceId,
        reasonCode: body.reasonCode,
        description: body.description,
        status: 'open',
        createdAt: new Date().toISOString(),
      };
    }
  }

  async createRecommendationFeedback(body: MusicRecommendationFeedbackCommand): Promise<MusicRecommendationFeedback> {
    try {
      return await musicApi().recommendation.feedback.create(body, { idempotencyKey: newIdempotencyKey() });
    } catch {
      return {
        id: `feedback-${newIdempotencyKey()}`,
        tenantId: TENANT,
        userId: USER,
        itemType: body.itemType,
        itemId: body.itemId,
        feedbackType: body.feedbackType,
        reasonCode: body.reasonCode,
        context: body.context,
        createdAt: new Date().toISOString(),
      };
    }
  }

  async listDownloadEntitlements(status?: string): Promise<MusicDownloadEntitlement[]> {
    try {
      const result = await musicApi().downloads.entitlements.list({ status, pageSize: 50 });
      return result.items;
    } catch {
      return status ? DEMO_ENTITLEMENTS.filter((e) => e.status === status) : DEMO_ENTITLEMENTS;
    }
  }

  async listPlaybackSessions(deviceId?: string): Promise<MusicPlaybackSession[]> {
    try {
      const result = await musicApi().playback.sessions.list({ deviceId, pageSize: 20 });
      return result.items;
    } catch {
      return deviceId ? DEMO_SESSIONS.filter((s) => s.deviceId === deviceId) : DEMO_SESSIONS;
    }
  }

  async createPlaybackSession(body: MusicPlaybackSessionCommand): Promise<MusicPlaybackSession> {
    try {
      return await musicApi().playback.sessions.create(body, { idempotencyKey: newIdempotencyKey() });
    } catch {
      return {
        id: `session-${newIdempotencyKey()}`,
        tenantId: TENANT,
        userId: USER,
        deviceId: body.deviceId,
        currentTrackId: body.currentTrackId,
        queue: body.queue,
        positionMs: body.positionMs,
        playbackState: body.playbackState,
      };
    }
  }

  async updatePlaybackSession(sessionId: string, body: MusicPlaybackSessionCommand): Promise<MusicPlaybackSession> {
    try {
      return await musicApi().playback.sessions.update(sessionId, body);
    } catch {
      return {
        id: sessionId,
        tenantId: TENANT,
        userId: USER,
        deviceId: body.deviceId,
        currentTrackId: body.currentTrackId,
        queue: body.queue,
        positionMs: body.positionMs,
        playbackState: body.playbackState,
      };
    }
  }

  async listListeningHistory(): Promise<MusicListeningHistoryItem[]> {
    try {
      const result = await musicApi().listeningHistory.list({ pageSize: 50 });
      return result.items;
    } catch {
      return DEMO_HISTORY;
    }
  }

  async createPlayEvent(body: Omit<MusicPlayEventCommand, 'occurredAt'> & { occurredAt?: string }): Promise<MusicListeningHistoryItem> {
    try {
      return await musicApi().playEvents.create(
        { ...body, occurredAt: body.occurredAt ?? new Date().toISOString() },
        { idempotencyKey: newIdempotencyKey() },
      );
    } catch {
      const demo = DEMO_TRACKS.find((t) => t.id === body.trackId);
      return {
        trackId: body.trackId,
        trackTitle: demo?.title ?? body.trackId,
        playCount: 1,
        lastPlayedAt: new Date().toISOString(),
        track: demo,
      };
    }
  }

  async listGenerations(status?: string): Promise<MusicAiGenerationTask[]> {
    try {
      const result = await musicApi().generations.list({ status, pageSize: 50 });
      return result.items;
    } catch {
      return status ? DEMO_GENERATIONS.filter((g) => g.status === status) : DEMO_GENERATIONS;
    }
  }

  async createGeneration(body: MusicAiGenerationTaskCommand): Promise<MusicAiGenerationTask> {
    try {
      return await musicApi().generations.create(body, { idempotencyKey: newIdempotencyKey() });
    } catch {
      const id = `demo-generation-${newIdempotencyKey()}`;
      const title = body.prompt.slice(0, 48) || 'AI generation';
      return {
        id,
        tenantId: TENANT,
        userId: USER,
        prompt: body.prompt,
        lyricsPrompt: body.lyricsPrompt,
        styleTags: body.styleTags,
        generationMode: body.generationMode ?? 'text_to_music',
        providerCode: body.providerCode,
        providerModel: body.providerModel,
        providerInvocationMode: 'async_task',
        requestedDurationSeconds: body.requestedDurationSeconds,
        variantCount: body.variantCount,
        referenceDriveUri: body.referenceDriveUri,
        status: 'succeeded',
        moderationStatus: 'approved',
        variants: demoVariants(id, title, body.requestedDurationSeconds),
        createdAt: new Date().toISOString(),
      };
    }
  }

  async retrieveGeneration(generationId: string): Promise<MusicAiGenerationTask> {
    try {
      return await musicApi().generations.retrieve(generationId);
    } catch {
      const found = DEMO_GENERATIONS.find((g) => g.id === generationId);
      if (found) return found;
      return {
        id: generationId,
        tenantId: TENANT,
        userId: USER,
        prompt: 'AI generation',
        styleTags: [],
        generationMode: 'text_to_music',
        providerCode: 'suno',
        providerModel: 'chirp-v4',
        providerInvocationMode: 'async_task',
        status: 'succeeded',
        moderationStatus: 'approved',
        variants: demoVariants(generationId, 'AI generation', 30),
      };
    }
  }

  async listGenerationEvents(generationId: string): Promise<MusicAiGenerationProviderEvent[]> {
    try {
      const result = await musicApi().generations.events.list(generationId, { pageSize: 50 });
      return result.items;
    } catch {
      return DEMO_EVENTS.filter((e) => e.taskId === generationId);
    }
  }

  async listStylePresets(): Promise<MusicAiStylePreset[]> {
    try {
      const result = await musicApi().generations.stylePresets.list({ status: 'active', pageSize: 50 });
      return result.items;
    } catch {
      return DEMO_STYLE_PRESETS;
    }
  }

  async listPromptTemplates(): Promise<MusicAiPromptTemplate[]> {
    try {
      const result = await musicApi().generations.promptTemplates.list({ status: 'active', pageSize: 50 });
      return result.items;
    } catch {
      return DEMO_PROMPT_TEMPLATES;
    }
  }

  async listProviders(status?: string): Promise<MusicAiGenerationProvider[]> {
    try {
      const result = await musicApi().generations.providers.list({ status, pageSize: 50 });
      return result.items;
    } catch {
      return status ? DEMO_PROVIDERS.filter((p) => p.status === status) : DEMO_PROVIDERS;
    }
  }

  async listProviderModels(providerCode?: string, status?: string): Promise<MusicAiGenerationProviderModel[]> {
    try {
      const result = await musicApi().generations.providerModels.list({ providerCode, status, pageSize: 50 });
      return result.items;
    } catch {
      return DEMO_PROVIDER_MODELS.filter((m) =>
        (!providerCode || m.providerCode === providerCode) && (!status || m.status === status),
      );
    }
  }

  async listGenerationNotifications(status?: string): Promise<MusicAiGenerationNotification[]> {
    try {
      const result = await musicApi().generations.notifications.list({ status, pageSize: 50 });
      return result.items;
    } catch {
      return status ? DEMO_NOTIFICATIONS.filter((n) => n.status === status) : DEMO_NOTIFICATIONS;
    }
  }

  async updateGenerationNotification(
    notificationId: string,
    status: MusicAiGenerationNotificationCommand['status'],
  ): Promise<MusicAiGenerationNotification> {
    try {
      return await musicApi().generations.notifications.update(notificationId, { status });
    } catch {
      const found = DEMO_NOTIFICATIONS.find((n) => n.id === notificationId);
      return found
        ? { ...found, status }
        : {
            id: notificationId,
            tenantId: TENANT,
            userId: USER,
            taskId: '',
            notificationType: 'generation',
            status,
            createdAt: new Date().toISOString(),
          };
    }
  }

  // Lookup helpers composed from the list endpoints above (no retrieve
  // endpoint exists for tracks/artists/albums/playlists/charts in the app API).
  async findTrackById(id: string): Promise<MusicTrack | undefined> {
    const tracks = await this.listTracks();
    return tracks.find((t) => t.id === id) ?? DEMO_TRACKS.find((t) => t.id === id);
  }

  async findArtistById(id: string): Promise<MusicArtist | undefined> {
    const artists = await this.listArtists();
    return artists.find((a) => a.id === id) ?? DEMO_ARTISTS.find((a) => a.id === id);
  }

  async findAlbumById(id: string): Promise<MusicAlbum | undefined> {
    const albums = await this.listAlbums();
    return albums.find((a) => a.id === id) ?? DEMO_ALBUMS.find((a) => a.id === id);
  }

  async findPlaylistById(id: string): Promise<MusicPlaylist | undefined> {
    const playlists = await this.listPlaylists();
    return playlists.find((p) => p.id === id) ?? DEMO_PLAYLISTS.find((p) => p.id === id);
  }

  async findChartById(id: string): Promise<MusicChart | undefined> {
    const charts = await this.listCharts();
    return charts.find((c) => c.id === id) ?? DEMO_CHARTS.find((c) => c.id === id);
  }
}

export const musicService = new MusicService();
