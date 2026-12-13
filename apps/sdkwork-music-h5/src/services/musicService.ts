import type {
  MusicAiGenerationNotification,
  MusicAiGenerationNotificationCommand,
  MusicAiGenerationProvider,
  MusicAiGenerationProviderEvent,
  MusicAiGenerationProviderModel,
  MusicAiGenerationTask,
  MusicAiGenerationTaskCommand,
  MusicAiGenerationTaskStatus,
  MusicAiGenerationVariant,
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
import * as client from '../runtime/musicClient';

/**
 * Music service: tries the real generated SDK (via runtime/musicClient) and
 * falls back to an in-memory demo dataset when the backend is unreachable,
 * so every mobile surface stays usable offline / in demo builds.
 * All ids stay strings end-to-end; no tenant/org is ever sent from here.
 */

function track(
  id: string,
  title: string,
  artistId: string,
  artistName: string,
  albumTitle: string,
  durationSeconds: number,
  tags: string[],
): MusicTrack {
  return {
    id,
    tenantId: '100001',
    artistId,
    artistName,
    albumId: `album-${id.replace('track-', '')}`,
    albumTitle,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title,
    durationSeconds,
    status: 'published',
    tags,
  };
}

export const MOCK_TRACKS: MusicTrack[] = [
  track('track-1', 'Digital Dreams', 'artist-1', 'The SDK Workers', 'Digital Dreams', 245, ['electronic', 'ambient']),
  track('track-2', 'Algorithm Rhythms', 'artist-2', 'Code Beats', 'Algorithm Rhythms', 198, ['hip-hop', 'tech']),
  track('track-3', 'Pixel Perfect', 'artist-3', 'Binary Band', 'Pixel Perfect', 312, ['rock', 'digital']),
  track('track-4', 'Summer Static', 'artist-4', 'Cloud Nine', 'Sky High', 210, ['pop', 'summer']),
  track('track-5', 'Neon Coastline', 'artist-1', 'The SDK Workers', 'Digital Dreams', 233, ['electronic', 'pop']),
  track('track-6', 'Afterglow Loop', 'artist-5', 'Midnight Coder', 'Debugging Dreams', 187, ['lo-fi', 'chill']),
  track('track-7', 'Recursive Melody', 'artist-6', 'Stack Overflow', 'Recursive Melody', 301, ['experimental', 'electronic']),
  track('track-11', 'Neural Symphony', 'ai-artist-1', 'AI Composer', 'Synthetic Classics', 278, ['ai-generated', 'classical', 'electronic']),
  track('track-12', 'Gradient Descent Groove', 'ai-artist-2', 'Deep Learning Beats', 'Model Behavior', 224, ['ai-generated', 'dance', 'tech']),
  track('track-13', 'Cloud Walker', 'artist-4', 'Cloud Nine', 'Sky High', 195, ['pop', 'uplifting']),
  track('track-14', 'Debugging Dreams', 'artist-5', 'Midnight Coder', 'Debugging Dreams', 267, ['lo-fi', 'chill']),
  track('track-15', 'Midnight Deploy', 'artist-2', 'Code Beats', 'Algorithm Rhythms', 240, ['hip-hop', 'tech']),
];

export const MOCK_ARTISTS: MusicArtist[] = [
  { id: 'artist-1', tenantId: '100001', slug: 'the-sdk-workers', name: 'The SDK Workers', bio: 'Electronic studio project shipping beats with every release.' },
  { id: 'artist-2', tenantId: '100001', slug: 'code-beats', name: 'Code Beats', bio: 'Hip-hop built from build logs and breakbeats.' },
  { id: 'artist-3', tenantId: '100001', slug: 'binary-band', name: 'Binary Band', bio: 'Rock trio recording at 0 and 1.' },
  { id: 'artist-4', tenantId: '100001', slug: 'cloud-nine', name: 'Cloud Nine', bio: 'Uplifting pop from above the weather.' },
  { id: 'artist-5', tenantId: '100001', slug: 'midnight-coder', name: 'Midnight Coder', bio: 'Lo-fi songs written after the tests pass.' },
  { id: 'artist-6', tenantId: '100001', slug: 'stack-overflow', name: 'Stack Overflow', bio: 'Experimental electronic recursion.' },
  { id: 'ai-artist-1', tenantId: '100001', slug: 'ai-composer', name: 'AI Composer', bio: 'Generative classical-electronic compositions.' },
  { id: 'ai-artist-2', tenantId: '100001', slug: 'deep-learning-beats', name: 'Deep Learning Beats', bio: 'Dance tracks sampled from model gradients.' },
];

export const MOCK_ALBUMS: MusicAlbum[] = [
  { id: 'album-1', tenantId: '100001', artistId: 'artist-1', slug: 'digital-dreams', title: 'Digital Dreams' },
  { id: 'album-2', tenantId: '100001', artistId: 'artist-2', slug: 'algorithm-rhythms', title: 'Algorithm Rhythms' },
  { id: 'album-3', tenantId: '100001', artistId: 'artist-3', slug: 'pixel-perfect', title: 'Pixel Perfect' },
  { id: 'album-6', tenantId: '100001', artistId: 'artist-4', slug: 'sky-high', title: 'Sky High' },
];

export const MOCK_PLAYLISTS: MusicPlaylist[] = [
  { id: 'playlist-1', tenantId: '100001', slug: 'summer-vibes', title: 'Summer Vibes 2026', description: 'The hottest tracks for summer', trackIds: ['track-4', 'track-5', 'track-13'] },
  { id: 'playlist-2', tenantId: '100001', slug: 'chill-coding', title: 'Chill Coding Sessions', description: 'Perfect background music for coding', trackIds: ['track-6', 'track-14', 'track-1', 'track-7'] },
  { id: 'playlist-3', tenantId: '100001', slug: 'ai-generated-hits', title: 'AI Generated Hits', description: 'Community generations trending this week', trackIds: ['track-11', 'track-12'] },
];

export const MOCK_CHARTS: MusicChart[] = [
  { id: 'chart-1', tenantId: '100001', slug: 'top-50-daily', title: 'Top 50 — Daily', chartType: 'daily', status: 'active' },
  { id: 'chart-2', tenantId: '100001', slug: 'ai-chart-weekly', title: 'AI Chart — Weekly', chartType: 'ai', status: 'active' },
  { id: 'chart-3', tenantId: '100001', slug: 'electronic-weekly', title: 'Electronic — Weekly', chartType: 'genre', status: 'active' },
];

const MOCK_SHELVES: MusicHomeShelf[] = [
  {
    id: 'shelf-1',
    tenantId: '100001',
    slug: 'personalized-for-you',
    title: 'Made for You',
    shelfType: 'personalized',
    items: MOCK_TRACKS.slice(0, 3).map((t, i) => ({
      id: `item-${i + 1}`, itemType: 'track' as const, itemId: t.id, position: i, reasonCode: 'based_on_listening', track: t,
    })),
  },
  {
    id: 'shelf-2',
    tenantId: '100001',
    slug: 'new-releases',
    title: 'New Releases',
    shelfType: 'new_release',
    items: MOCK_PLAYLISTS.slice(0, 2).map((p, i) => ({
      id: `item-${i + 4}`, itemType: 'playlist' as const, itemId: p.id, position: i, playlist: p,
    })),
  },
  {
    id: 'shelf-3',
    tenantId: '100001',
    slug: 'ai-generated',
    title: 'AI Generated Hits',
    shelfType: 'ai_generation',
    items: [MOCK_TRACKS[7], MOCK_TRACKS[8]].map((t, i) => ({
      id: `item-${i + 6}`, itemType: 'track' as const, itemId: t.id, position: i, reasonCode: 'trending_ai', track: t,
    })),
  },
  {
    id: 'shelf-4',
    tenantId: '100001',
    slug: 'top-charts',
    title: 'Top Charts',
    shelfType: 'chart',
    items: MOCK_TRACKS.slice(9, 12).map((t, i) => ({
      id: `item-${i + 8}`, itemType: 'track' as const, itemId: t.id, position: i, track: t,
    })),
  },
];

const MOCK_SUGGESTIONS: MusicSearchSuggestion[] = [
  { id: 'suggestion-1', tenantId: '100001', suggestionType: 'hot', displayText: 'lo-fi coding beats', queryText: 'lo-fi', weight: 90 },
  { id: 'suggestion-2', tenantId: '100001', suggestionType: 'ai_style', displayText: 'AI pop anthem', queryText: 'ai-generated pop', weight: 80 },
  { id: 'suggestion-3', tenantId: '100001', suggestionType: 'scene', displayText: 'Summer drive', queryText: 'summer', weight: 70 },
  { id: 'suggestion-4', tenantId: '100001', suggestionType: 'hot', displayText: 'electronic', queryText: 'electronic', weight: 60 },
];

const MOCK_STYLE_PRESETS: MusicAiStylePreset[] = [
  { id: 'style-1', tenantId: '100001', slug: 'sunshine-pop', title: 'Sunshine Pop', styleTags: ['pop', 'upbeat', 'summer'], promptHint: 'Bright pop with acoustic guitar', status: 'active' },
  { id: 'style-2', tenantId: '100001', slug: 'lo-fi-study', title: 'Lo-Fi Study', styleTags: ['lo-fi', 'chill', 'study'], promptHint: 'Dusty lo-fi beat, vinyl noise', status: 'active' },
  { id: 'style-3', tenantId: '100001', slug: 'cinematic-electronic', title: 'Cinematic Electronic', styleTags: ['electronic', 'cinematic', 'ambient'], promptHint: 'Wide cinematic synth pads', status: 'active' },
  { id: 'style-4', tenantId: '100001', slug: 'indie-rock', title: 'Indie Rock', styleTags: ['rock', 'indie', 'guitar'], promptHint: 'Guitar-driven indie rock', status: 'active' },
];

const MOCK_PROMPT_TEMPLATES: MusicAiPromptTemplate[] = [
  { id: 'template-1', tenantId: '100001', slug: 'anthem', title: 'Anthem', templateText: 'A stadium anthem about {topic}, energetic drums and gang vocals', variables: ['topic'], status: 'active' },
  { id: 'template-2', tenantId: '100001', slug: 'lullaby', title: 'Lullaby', templateText: 'A gentle lullaby for {topic}, soft piano and humming', variables: ['topic'], status: 'active' },
  { id: 'template-3', tenantId: '100001', slug: 'rap-verse', title: 'Rap Verse', templateText: 'A rap song about {topic} with a heavy 808 beat', variables: ['topic'], status: 'active' },
];

const MOCK_PROVIDERS: MusicAiGenerationProvider[] = [
  {
    id: 'provider-1', tenantId: '100001', providerCode: 'suno', displayName: 'Suno via CloudRouter', providerFamily: 'suno',
    capability: 'text_to_music', invocationMode: 'async_task',
    cloudRouterProviderCode: 'suno', cloudRouterEndpointKey: 'suno.music.generations.create',
    cloudRouterStandardPath: '/suno/v1/music/generations', cloudRouterSdkFamily: 'cloudrouter-open-sdk',
    cloudRouterApiAuthority: 'sdkwork-cloudrouter.ai', cloudRouterApiPrefix: '/v1',
    cloudRouterCreateOperationId: 'sunoCreateMusicGeneration', cloudRouterRetrieveOperationId: 'sunoRetrieveMusicGeneration',
    cloudRouterRetrieveStandardPath: '/suno/v1/music/generations/{task_id}',
    supportsPolling: true, supportsWebhook: true, status: 'active',
  },
];

const MOCK_PROVIDER_MODELS: MusicAiGenerationProviderModel[] = [
  { id: 'model-1', tenantId: '100001', providerId: 'provider-1', providerCode: 'suno', modelName: 'chirp-v4', displayName: 'Suno Chirp v4', capability: 'text_to_music', minDurationSeconds: 10, maxDurationSeconds: 240, maxVariantCount: 4, supportedFormats: ['mp3'], supportedStyleTags: ['pop', 'rock', 'electronic'], pricingUnit: 'credit', status: 'active' },
  { id: 'model-2', tenantId: '100001', providerId: 'provider-1', providerCode: 'suno', modelName: 'chirp-v3.5', displayName: 'Suno Chirp v3.5', capability: 'lyrics_to_music', minDurationSeconds: 10, maxDurationSeconds: 180, maxVariantCount: 2, supportedFormats: ['mp3'], supportedStyleTags: ['pop', 'lo-fi'], pricingUnit: 'credit', status: 'active' },
];

function mockVariants(taskId: string, title: string, count: number): MusicAiGenerationVariant[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${taskId}-variant-${i + 1}`,
    tenantId: '100001',
    taskId,
    title: `${title} — Variant ${i + 1}`,
    audio: { kind: 'audio' as const, source: 'generated' as const, durationSeconds: 180 + i * 12 },
    durationSeconds: 180 + i * 12,
    moderationStatus: 'approved' as const,
  }));
}

const MOCK_GENERATIONS: MusicAiGenerationTask[] = [
  {
    id: 'gen-1', tenantId: '100001', userId: 'user-demo', prompt: 'Uplifting pop anthem about summer road trips',
    styleTags: ['pop', 'upbeat'], generationMode: 'text_to_music', providerCode: 'suno', providerModel: 'chirp-v4',
    providerInvocationMode: 'async_task', variantCount: 2, status: 'succeeded', moderationStatus: 'approved',
    requestedDurationSeconds: 180, variants: mockVariants('gen-1', 'Summer Road Trip', 2),
    lyricsPrompt: '[Verse]\nWindows down on the coastal road\nSalt air singing through the radio',
  },
  {
    id: 'gen-2', tenantId: '100001', userId: 'user-demo', prompt: 'Lo-fi beat for late-night coding',
    styleTags: ['lo-fi', 'chill'], generationMode: 'text_to_music', providerCode: 'suno', providerModel: 'chirp-v4',
    providerInvocationMode: 'async_task', variantCount: 2, status: 'running', moderationStatus: 'pending',
    requestedDurationSeconds: 150,
  },
];

// Mutable in-memory demo stores (session-scoped fallback state).
const demoLibrary: MusicUserLibraryItem[] = [
  { id: 'library-1', tenantId: '100001', userId: 'user-demo', itemType: 'track', itemId: 'track-1', source: 'favorite' },
  { id: 'library-2', tenantId: '100001', userId: 'user-demo', itemType: 'playlist', itemId: 'playlist-2', source: 'followed' },
];
const demoComments: MusicComment[] = [
  { id: 'comment-1', tenantId: '100001', userId: 'user-2', resourceType: 'track', resourceId: 'track-1', body: 'This hook has been stuck in my head all week.', moderationStatus: 'approved', likeCount: 12, createdAt: '2026-07-01T10:00:00Z' },
  { id: 'comment-2', tenantId: '100001', userId: 'user-3', resourceType: 'track', resourceId: 'track-1', body: 'That synth bridge at the end is perfect.', moderationStatus: 'approved', likeCount: 4, createdAt: '2026-07-02T09:30:00Z' },
];
const demoNotifications: MusicAiGenerationNotification[] = [
  { id: 'notification-1', tenantId: '100001', userId: 'user-demo', taskId: 'gen-1', notificationType: 'generation_succeeded', title: 'Your song is ready', body: 'Summer Road Trip finished generating.', status: 'unread', createdAt: '2026-07-03T08:00:00Z' },
  { id: 'notification-2', tenantId: '100001', userId: 'user-demo', taskId: 'gen-2', notificationType: 'generation_running', title: 'Generation in progress', body: 'Lo-fi beat for late-night coding is still rendering.', status: 'unread', createdAt: '2026-07-03T08:05:00Z' },
];
const demoEntitlements: MusicDownloadEntitlement[] = [
  { id: 'entitlement-1', tenantId: '100001', userId: 'user-demo', trackId: 'track-1', audioAssetId: 'asset-1', quality: 'high', status: 'active', track: MOCK_TRACKS[0] },
];
const demoHistory: MusicListeningHistoryItem[] = [
  { trackId: 'track-1', trackTitle: 'Digital Dreams', playCount: 14, lastPlayedAt: '2026-07-04T21:00:00Z', track: MOCK_TRACKS[0] },
  { trackId: 'track-11', trackTitle: 'Neural Symphony', playCount: 6, lastPlayedAt: '2026-07-04T18:20:00Z', track: MOCK_TRACKS[7] },
  { trackId: 'track-6', trackTitle: 'Afterglow Loop', playCount: 9, lastPlayedAt: '2026-07-03T23:10:00Z', track: MOCK_TRACKS[5] },
];
let demoCounter = 100;

async function fallback<T>(real: () => Promise<T>, mock: () => T): Promise<T> {
  try {
    return await real();
  } catch {
    return mock();
  }
}

function findTrack(id: string): MusicTrack | undefined {
  return MOCK_TRACKS.find((t) => t.id === id);
}

function advanceMockGeneration(task: MusicAiGenerationTask): MusicAiGenerationTask {
  const order: MusicAiGenerationTaskStatus[] = ['queued', 'routing', 'submitted', 'running', 'waiting_webhook', 'succeeded'];
  const idx = order.indexOf(task.status);
  if (idx >= 0 && idx < order.length - 1) {
    const next = order[idx + 1];
    task.status = next;
    task.providerStatus = next;
    if (next === 'succeeded' && (!task.variants || task.variants.length === 0)) {
      task.variants = mockVariants(task.id, task.prompt.slice(0, 42) || 'Untitled', task.variantCount ?? 2);
      task.moderationStatus = 'approved';
      task.completedAt = new Date().toISOString();
    }
  }
  return task;
}

class MusicService {
  // Home / search
  async getHomeShelves(cursor?: string, pageSize?: number): Promise<MusicHomeShelf[]> {
    return fallback(() => client.listHomeShelves(cursor, pageSize), () => MOCK_SHELVES);
  }

  async search(q: string, type_?: string, pageSize?: number): Promise<MusicSearchResult[]> {
    return fallback(
      () => client.listSearch(q, type_, pageSize),
      () => {
        const needle = q.toLowerCase();
        const hits: MusicSearchResult[] = [];
        for (const t of MOCK_TRACKS) {
          if (t.title.toLowerCase().includes(needle) || t.artistName?.toLowerCase().includes(needle) || t.tags?.some((x) => x.toLowerCase().includes(needle))) {
            hits.push({ resourceType: 'track', resourceId: t.id, title: t.title, subtitle: t.artistName, track: t });
          }
        }
        for (const a of MOCK_ARTISTS) {
          if (a.name.toLowerCase().includes(needle)) hits.push({ resourceType: 'artist', resourceId: a.id, title: a.name, artist: a });
        }
        for (const al of MOCK_ALBUMS) {
          if (al.title.toLowerCase().includes(needle)) hits.push({ resourceType: 'album', resourceId: al.id, title: al.title, album: al });
        }
        for (const p of MOCK_PLAYLISTS) {
          if (p.title.toLowerCase().includes(needle)) hits.push({ resourceType: 'playlist', resourceId: p.id, title: p.title, subtitle: p.description, playlist: p });
        }
        for (const c of MOCK_CHARTS) {
          if (c.title.toLowerCase().includes(needle)) hits.push({ resourceType: 'chart', resourceId: c.id, title: c.title });
        }
        return type_ ? hits.filter((h) => h.resourceType === type_) : hits;
      },
    );
  }

  async searchSuggestions(type_?: string, pageSize?: number): Promise<MusicSearchSuggestion[]> {
    return fallback(
      () => client.listSearchSuggestions(type_, pageSize),
      () => (type_ ? MOCK_SUGGESTIONS.filter((s) => s.suggestionType === type_) : MOCK_SUGGESTIONS),
    );
  }

  // Catalog lists (the SDK exposes list endpoints; detail lookups resolve by id from the list)
  async listTracks(params?: { artistId?: string; albumId?: string; q?: string; status?: string }): Promise<MusicTrack[]> {
    return fallback(
      () => client.listTracks(params),
      () => MOCK_TRACKS.filter((t) =>
        (!params?.artistId || t.artistId === params.artistId) &&
        (!params?.albumId || t.albumId === params.albumId) &&
        (!params?.q || t.title.toLowerCase().includes(params.q.toLowerCase())),
      ),
    );
  }

  async listArtists(params?: { q?: string; status?: string }): Promise<MusicArtist[]> {
    return fallback(
      () => client.listArtists(params),
      () => MOCK_ARTISTS.filter((a) => !params?.q || a.name.toLowerCase().includes(params.q.toLowerCase())),
    );
  }

  async listAlbums(params?: { artistId?: string; q?: string; status?: string }): Promise<MusicAlbum[]> {
    return fallback(
      () => client.listAlbums(params),
      () => MOCK_ALBUMS.filter((a) =>
        (!params?.artistId || a.artistId === params.artistId) &&
        (!params?.q || a.title.toLowerCase().includes(params.q.toLowerCase())),
      ),
    );
  }

  async listPlaylists(params?: { q?: string; status?: string }): Promise<MusicPlaylist[]> {
    return fallback(
      () => client.listPlaylists(params),
      () => MOCK_PLAYLISTS.filter((p) => !params?.q || p.title.toLowerCase().includes(params.q.toLowerCase())),
    );
  }

  async listCharts(params?: { q?: string; status?: string }): Promise<MusicChart[]> {
    return fallback(
      () => client.listCharts(params),
      () => MOCK_CHARTS.filter((c) => !params?.q || c.title.toLowerCase().includes(params.q.toLowerCase())),
    );
  }

  async listChartEntries(chartId: string, pageSize?: number): Promise<MusicChartEntry[]> {
    return fallback(
      () => client.listChartEntries(chartId, pageSize),
      () => {
        const ids = chartId === 'chart-2' ? ['track-11', 'track-12', 'track-1'] : ['track-13', 'track-1', 'track-4', 'track-2', 'track-11'];
        return ids.map((trackId, i) => ({
          id: `${chartId}-entry-${i + 1}`, tenantId: '100001', chartId, trackId,
          track: findTrack(trackId), rank: i + 1, previousRank: i + 2, score: 100 - i * 7,
        }));
      },
    );
  }

  // Detail lookups by id (resolved from list endpoints; mock on miss)
  async getTrackById(id: string): Promise<MusicTrack | null> {
    const fromList = (await this.listTracks({})).find((t) => t.id === id);
    return fromList ?? findTrack(id) ?? null;
  }

  async getArtistById(id: string): Promise<MusicArtist | null> {
    const fromList = (await this.listArtists({})).find((a) => a.id === id);
    return fromList ?? MOCK_ARTISTS.find((a) => a.id === id) ?? null;
  }

  async getAlbumById(id: string): Promise<MusicAlbum | null> {
    const fromList = (await this.listAlbums({})).find((a) => a.id === id);
    return fromList ?? MOCK_ALBUMS.find((a) => a.id === id) ?? null;
  }

  async getPlaylistById(id: string): Promise<MusicPlaylist | null> {
    const fromList = (await this.listPlaylists({})).find((p) => p.id === id);
    return fromList ?? MOCK_PLAYLISTS.find((p) => p.id === id) ?? null;
  }

  async getChartById(id: string): Promise<MusicChart | null> {
    const fromList = (await this.listCharts({})).find((c) => c.id === id);
    return fromList ?? MOCK_CHARTS.find((c) => c.id === id) ?? null;
  }

  // Library
  async listLibraryItems(itemType?: string, pageSize?: number): Promise<MusicUserLibraryItem[]> {
    return fallback(
      () => client.listLibraryItems(itemType, pageSize),
      () => demoLibrary.filter((i) => !itemType || i.itemType === itemType),
    );
  }

  async createLibraryItem(body: MusicLibraryItemCommand): Promise<MusicUserLibraryItem> {
    return fallback(
      () => client.createLibraryItem(body),
      () => {
        const item: MusicUserLibraryItem = {
          id: `library-${++demoCounter}`, tenantId: '100001', userId: 'user-demo',
          itemType: body.itemType, itemId: body.itemId, source: body.source,
        };
        demoLibrary.unshift(item);
        return item;
      },
    );
  }

  async deleteLibraryItem(itemId: string): Promise<void> {
    return fallback(
      () => client.deleteLibraryItem(itemId),
      () => {
        const idx = demoLibrary.findIndex((i) => i.id === itemId || i.itemId === itemId);
        if (idx >= 0) demoLibrary.splice(idx, 1);
      },
    );
  }

  async addTrackToPlaylist(playlistId: string, body: MusicPlaylistTrackCommand): Promise<void> {
    return fallback(
      () => client.createPlaylistTrack(playlistId, body),
      () => {
        const p = MOCK_PLAYLISTS.find((x) => x.id === playlistId);
        if (p && !p.trackIds.includes(body.trackId)) p.trackIds = [...p.trackIds, body.trackId];
      },
    );
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<void> {
    return fallback(
      () => client.deletePlaylistTrack(playlistId, trackId),
      () => {
        const p = MOCK_PLAYLISTS.find((x) => x.id === playlistId);
        if (p) p.trackIds = p.trackIds.filter((id) => id !== trackId);
      },
    );
  }

  async followPlaylist(playlistId: string, body: MusicPlaylistFollowCommand = {}): Promise<void> {
    await fallback(
      () => client.createPlaylistFollow(playlistId, body),
      () => {
        if (!demoLibrary.some((i) => i.itemType === 'playlist' && i.itemId === playlistId)) {
          demoLibrary.unshift({ id: `library-${++demoCounter}`, tenantId: '100001', userId: 'user-demo', itemType: 'playlist', itemId: playlistId, source: 'followed' });
        }
      },
    );
  }

  async unfollowPlaylist(playlistId: string): Promise<void> {
    await fallback(
      () => client.deletePlaylistFollow(playlistId),
      () => {
        const idx = demoLibrary.findIndex((i) => i.itemType === 'playlist' && i.itemId === playlistId);
        if (idx >= 0) demoLibrary.splice(idx, 1);
      },
    );
  }

  // Comments / reports / feedback
  async listComments(resourceType: string, resourceId: string, pageSize?: number): Promise<MusicComment[]> {
    return fallback(
      () => client.listComments(resourceType, resourceId, pageSize),
      () => demoComments.filter((c) => c.resourceType === resourceType && c.resourceId === resourceId),
    );
  }

  async createComment(body: MusicCommentCommand): Promise<MusicComment> {
    return fallback(
      () => client.createComment(body),
      () => {
        const comment: MusicComment = {
          id: `comment-${++demoCounter}`, tenantId: '100001', userId: 'user-demo',
          resourceType: body.resourceType, resourceId: body.resourceId, body: body.body,
          moderationStatus: 'pending', likeCount: 0, createdAt: new Date().toISOString(),
        };
        demoComments.unshift(comment);
        return comment;
      },
    );
  }

  async createContentReport(body: MusicContentReportCommand): Promise<MusicContentReport> {
    return fallback(
      () => client.createContentReport(body),
      () => ({
        id: `report-${++demoCounter}`, tenantId: '100001', reporterUserId: 'user-demo',
        resourceType: body.resourceType, resourceId: body.resourceId,
        reasonCode: body.reasonCode, description: body.description, status: 'open' as MusicContentReport['status'],
      }),
    );
  }

  async createRecommendationFeedback(body: MusicRecommendationFeedbackCommand): Promise<MusicRecommendationFeedback> {
    return fallback(
      () => client.createRecommendationFeedback(body),
      () => ({
        id: `feedback-${++demoCounter}`, tenantId: '100001', userId: 'user-demo',
        itemType: body.itemType, itemId: body.itemId, feedbackType: body.feedbackType, reasonCode: body.reasonCode,
      }),
    );
  }

  // Downloads / playback / history
  async listDownloadEntitlements(status?: string, pageSize?: number): Promise<MusicDownloadEntitlement[]> {
    return fallback(
      () => client.listDownloadEntitlements(status, pageSize),
      () => demoEntitlements.filter((e) => !status || e.status === status),
    );
  }

  async listPlaybackSessions(deviceId?: string, pageSize?: number): Promise<MusicPlaybackSession[]> {
    return fallback(
      () => client.listPlaybackSessions(deviceId, pageSize),
      () => [],
    );
  }

  async createPlaybackSession(body: MusicPlaybackSessionCommand): Promise<MusicPlaybackSession> {
    return fallback(
      () => client.createPlaybackSession(body),
      () => ({
        id: `session-${++demoCounter}`, tenantId: '100001', userId: 'user-demo',
        deviceId: body.deviceId, currentTrackId: body.currentTrackId, queue: body.queue,
        positionMs: body.positionMs, playbackState: body.playbackState,
      }),
    );
  }

  async updatePlaybackSession(sessionId: string, body: MusicPlaybackSessionCommand): Promise<MusicPlaybackSession> {
    return fallback(
      () => client.updatePlaybackSession(sessionId, body),
      () => ({
        id: sessionId, tenantId: '100001', userId: 'user-demo',
        deviceId: body.deviceId, currentTrackId: body.currentTrackId, queue: body.queue,
        positionMs: body.positionMs, playbackState: body.playbackState,
      }),
    );
  }

  async listListeningHistory(pageSize?: number): Promise<MusicListeningHistoryItem[]> {
    return fallback(
      () => client.listListeningHistory(pageSize),
      () => demoHistory,
    );
  }

  async createPlayEvent(body: MusicPlayEventCommand): Promise<MusicListeningHistoryItem> {
    return fallback(
      () => client.createPlayEvent(body),
      () => {
        const t = findTrack(body.trackId);
        const existing = demoHistory.find((h) => h.trackId === body.trackId);
        if (existing) {
          existing.playCount += 1;
          existing.lastPlayedAt = body.occurredAt;
          return existing;
        }
        const item: MusicListeningHistoryItem = {
          trackId: body.trackId, trackTitle: t?.title ?? body.trackId, playCount: 1,
          lastPlayedAt: body.occurredAt, track: t,
        };
        demoHistory.unshift(item);
        return item;
      },
    );
  }

  // Generations
  async listGenerations(status?: string, pageSize?: number): Promise<MusicAiGenerationTask[]> {
    return fallback(
      () => client.listGenerations(status, pageSize),
      () => MOCK_GENERATIONS.filter((g) => !status || g.status === status),
    );
  }

  async createGeneration(body: MusicAiGenerationTaskCommand, idempotencyKey?: string): Promise<MusicAiGenerationTask> {
    return fallback(
      () => client.createGeneration(body, idempotencyKey),
      () => {
        const task: MusicAiGenerationTask = {
          id: `gen-${++demoCounter}`, tenantId: '100001', userId: 'user-demo',
          prompt: body.prompt, lyricsPrompt: body.lyricsPrompt, styleTags: body.styleTags,
          generationMode: body.generationMode ?? 'text_to_music',
          providerCode: body.providerCode, providerModel: body.providerModel,
          providerInvocationMode: 'async_task', referenceDriveUri: body.referenceDriveUri,
          requestedDurationSeconds: body.requestedDurationSeconds, variantCount: body.variantCount ?? 2,
          status: 'queued', moderationStatus: 'pending',
        };
        MOCK_GENERATIONS.unshift(task);
        return advanceMockGeneration(task);
      },
    );
  }

  async retrieveGeneration(generationId: string): Promise<MusicAiGenerationTask | null> {
    return fallback(
      () => client.retrieveGeneration(generationId),
      () => {
        const task = MOCK_GENERATIONS.find((g) => g.id === generationId);
        return task ? advanceMockGeneration({ ...task }) : createDemoGeneration(generationId);
      },
    );
  }

  async listGenerationEvents(generationId: string, pageSize?: number): Promise<MusicAiGenerationProviderEvent[]> {
    return fallback(
      () => client.listGenerationEvents(generationId, pageSize),
      () => {
        const task = MOCK_GENERATIONS.find((g) => g.id === generationId);
        const statuses: MusicAiGenerationTaskStatus[] = task?.status === 'succeeded'
          ? ['queued', 'running', 'succeeded']
          : ['queued', 'running'];
        return statuses.map((s, i) => ({
          id: `${generationId}-event-${i + 1}`, tenantId: '100001', taskId: generationId,
          providerCode: task?.providerCode ?? 'suno', eventType: s === 'succeeded' ? 'completed' : 'status_update',
          source: 'poll' as const, providerStatus: s,
          statusBefore: statuses[Math.max(0, i - 1)], statusAfter: s,
          hasOutputs: s === 'succeeded',
          createdAt: new Date(Date.now() - (statuses.length - i) * 3000).toISOString(),
        }));
      },
    );
  }

  async listStylePresets(status?: string, pageSize?: number): Promise<MusicAiStylePreset[]> {
    return fallback(
      () => client.listStylePresets(status, pageSize),
      () => MOCK_STYLE_PRESETS.filter((s) => !status || s.status === status),
    );
  }

  async listPromptTemplates(status?: string, pageSize?: number): Promise<MusicAiPromptTemplate[]> {
    return fallback(
      () => client.listPromptTemplates(status, pageSize),
      () => MOCK_PROMPT_TEMPLATES.filter((t) => !status || t.status === status),
    );
  }

  async listGenerationProviders(status?: string, pageSize?: number): Promise<MusicAiGenerationProvider[]> {
    return fallback(
      () => client.listGenerationProviders(status, pageSize),
      () => MOCK_PROVIDERS.filter((p) => !status || p.status === status),
    );
  }

  async listGenerationProviderModels(params?: {
    providerCode?: string;
    status?: string;
    pageSize?: number;
  }): Promise<MusicAiGenerationProviderModel[]> {
    return fallback(
      () => client.listGenerationProviderModels(params),
      () => MOCK_PROVIDER_MODELS.filter((m) =>
        (!params?.providerCode || m.providerCode === params.providerCode) &&
        (!params?.status || m.status === params.status),
      ),
    );
  }

  async listGenerationNotifications(status?: string, pageSize?: number): Promise<MusicAiGenerationNotification[]> {
    return fallback(
      () => client.listGenerationNotifications(status, pageSize),
      () => demoNotifications.filter((n) => !status || n.status === status),
    );
  }

  async updateGenerationNotification(
    notificationId: string,
    body: MusicAiGenerationNotificationCommand,
  ): Promise<MusicAiGenerationNotification> {
    return fallback(
      () => client.updateGenerationNotification(notificationId, body),
      () => {
        const n = demoNotifications.find((x) => x.id === notificationId);
        if (n) {
          n.status = body.status;
          if (body.status === 'read') n.readAt = new Date().toISOString();
          return n;
        }
        return {
          id: notificationId, tenantId: '100001', userId: 'user-demo', taskId: '',
          notificationType: 'update', status: body.status, createdAt: new Date().toISOString(),
        };
      },
    );
  }
}

function createDemoGeneration(id: string): MusicAiGenerationTask {
  const task: MusicAiGenerationTask = {
    id, tenantId: '100001', userId: 'user-demo', prompt: 'Demo generation',
    styleTags: ['pop'], generationMode: 'text_to_music', providerCode: 'suno', providerModel: 'chirp-v4',
    providerInvocationMode: 'async_task', variantCount: 2, status: 'succeeded', moderationStatus: 'approved',
    variants: mockVariants(id, 'Demo Generation', 2),
  };
  MOCK_GENERATIONS.unshift(task);
  return task;
}

export const musicService = new MusicService();
export { findTrack as findMockTrack };
