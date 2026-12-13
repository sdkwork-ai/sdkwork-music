import type {
  MusicAiGenerationNotification,
  MusicAiGenerationProvider,
  MusicAiGenerationProviderEvent,
  MusicAiGenerationProviderModel,
  MusicAiGenerationTask,
  MusicAiPromptTemplate,
  MusicAiStylePreset,
  MusicAlbum,
  MusicArtist,
  MusicChart,
  MusicChartEntry,
  MusicComment,
  MusicDownloadEntitlement,
  MusicHomeShelf,
  MusicListeningHistoryItem,
  MusicPlaybackSession,
  MusicPlaylist,
  MusicSearchResult,
  MusicSearchSuggestion,
  MusicTrack,
  MusicUserLibraryItem,
} from '../types/music';

const TENANT = '100001';
const USER = 'demo-user';

function track(
  id: string,
  artistId: string,
  artistName: string,
  albumId: string | undefined,
  albumTitle: string | undefined,
  slug: string,
  title: string,
  durationSeconds: number,
  tags: string[],
): MusicTrack {
  return {
    id,
    tenantId: TENANT,
    artistId,
    artistName,
    albumId,
    albumTitle,
    slug,
    title,
    durationSeconds,
    status: 'published',
    tags,
  };
}

export const DEMO_TRACKS: MusicTrack[] = [
  track('track-1', 'artist-1', 'The SDK Workers', 'album-1', 'Digital Dreams', 'digital-dreams', 'Digital Dreams', 245, ['electronic', 'ambient']),
  track('track-2', 'artist-2', 'Code Beats', 'album-2', 'Algorithm Rhythms', 'algorithm-rhythms', 'Algorithm Rhythms', 198, ['hip-hop', 'tech']),
  track('track-3', 'artist-3', 'Binary Band', 'album-3', 'Pixel Perfect', 'pixel-perfect', 'Pixel Perfect', 312, ['rock', 'digital']),
  track('track-4', 'artist-1', 'The SDK Workers', 'album-1', 'Digital Dreams', 'compile-my-heart', 'Compile My Heart', 210, ['pop', 'electronic']),
  track('track-5', 'artist-4', 'Cloud Nine', 'album-6', 'Sky High', 'summer-deploy', 'Summer Deploy', 226, ['pop', 'summer']),
  track('track-6', 'artist-5', 'Midnight Coder', 'album-7', 'Night Builds', 'night-build', 'Night Build', 187, ['lo-fi']),
  track('track-7', 'artist-5', 'Midnight Coder', 'album-7', 'Night Builds', 'focus-loop', 'Focus Loop', 260, ['ambient', 'focus']),
  track('track-8', 'artist-2', 'Code Beats', 'album-2', 'Algorithm Rhythms', 'git-commit-groove', 'Git Commit Groove', 171, ['funk', 'tech']),
  track('track-9', 'artist-6', 'Stack Overflow', 'album-8', 'Recursion', 'infinite-loop-love', 'Infinite Loop Love', 234, ['experimental']),
  track('track-10', 'artist-3', 'Binary Band', 'album-3', 'Pixel Perfect', 'hello-world', 'Hello World', 203, ['rock']),
  track('track-11', 'ai-artist-1', 'AI Composer', undefined, undefined, 'neural-symphony', 'Neural Symphony', 278, ['ai-generated', 'classical', 'electronic']),
  track('track-12', 'ai-artist-2', 'Deep Learning Beats', undefined, undefined, 'gradient-descent-groove', 'Gradient Descent Groove', 224, ['ai-generated', 'dance', 'tech']),
  track('track-13', 'artist-4', 'Cloud Nine', 'album-6', 'Sky High', 'cloud-walker', 'Cloud Walker', 195, ['pop', 'uplifting']),
  track('track-14', 'artist-5', 'Midnight Coder', undefined, undefined, 'debugging-dreams', 'Debugging Dreams', 267, ['lo-fi', 'chill']),
  track('track-15', 'artist-6', 'Stack Overflow', undefined, undefined, 'recursive-melody', 'Recursive Melody', 301, ['experimental', 'electronic']),
];

export const DEMO_PLAYLISTS: MusicPlaylist[] = [
  {
    id: 'playlist-1',
    tenantId: TENANT,
    slug: 'summer-vibes',
    title: 'Summer Vibes 2026',
    description: 'The hottest tracks for summer',
    trackIds: ['track-4', 'track-5', 'track-6'],
  },
  {
    id: 'playlist-2',
    tenantId: TENANT,
    slug: 'chill-coding',
    title: 'Chill Coding Sessions',
    description: 'Perfect background music for coding',
    trackIds: ['track-7', 'track-8', 'track-9', 'track-10', 'track-14'],
  },
  {
    id: 'playlist-3',
    tenantId: TENANT,
    slug: 'ai-hits',
    title: 'AI Generated Hits',
    description: 'Creations from the community studio',
    trackIds: ['track-11', 'track-12'],
  },
];

export const DEMO_ARTISTS: MusicArtist[] = [
  { id: 'artist-1', tenantId: TENANT, slug: 'the-sdk-workers', name: 'The SDK Workers', bio: 'Electronic duo shipping nightly builds.' },
  { id: 'artist-2', tenantId: TENANT, slug: 'code-beats', name: 'Code Beats', bio: 'Hip-hop and funk from the terminal.' },
  { id: 'artist-3', tenantId: TENANT, slug: 'binary-band', name: 'Binary Band', bio: 'Rock band named after base two.' },
  { id: 'artist-4', tenantId: TENANT, slug: 'cloud-nine', name: 'Cloud Nine', bio: 'Uplifting pop above the deploy ceiling.' },
  { id: 'artist-5', tenantId: TENANT, slug: 'midnight-coder', name: 'Midnight Coder', bio: 'Lo-fi chill for late-night debugging.' },
  { id: 'artist-6', tenantId: TENANT, slug: 'stack-overflow', name: 'Stack Overflow', bio: 'Experimental recursion in melody form.' },
  { id: 'ai-artist-1', tenantId: TENANT, slug: 'ai-composer', name: 'AI Composer', bio: 'Demo AI artist persona.' },
];

export const DEMO_ALBUMS: MusicAlbum[] = [
  { id: 'album-1', tenantId: TENANT, artistId: 'artist-1', slug: 'digital-dreams', title: 'Digital Dreams' },
  { id: 'album-2', tenantId: TENANT, artistId: 'artist-2', slug: 'algorithm-rhythms', title: 'Algorithm Rhythms' },
  { id: 'album-3', tenantId: TENANT, artistId: 'artist-3', slug: 'pixel-perfect', title: 'Pixel Perfect' },
  { id: 'album-4', tenantId: TENANT, artistId: 'artist-1', slug: 'compiling-emotions', title: 'Compiling Emotions' },
  { id: 'album-6', tenantId: TENANT, artistId: 'artist-4', slug: 'sky-high', title: 'Sky High' },
  { id: 'album-7', tenantId: TENANT, artistId: 'artist-5', slug: 'night-builds', title: 'Night Builds' },
  { id: 'album-8', tenantId: TENANT, artistId: 'artist-6', slug: 'recursion', title: 'Recursion' },
];

export const DEMO_CHARTS: MusicChart[] = [
  { id: 'chart-1', tenantId: TENANT, slug: 'top-50-daily', title: 'Top 50 Daily', chartType: 'daily', status: 'active' },
  { id: 'chart-2', tenantId: TENANT, slug: 'weekly-rising', title: 'Weekly Rising', chartType: 'weekly', status: 'active' },
  { id: 'chart-3', tenantId: TENANT, slug: 'ai-chart', title: 'AI Chart', chartType: 'ai', status: 'active' },
];

export const DEMO_CHART_ENTRIES: MusicChartEntry[] = DEMO_TRACKS.slice(0, 8).map((t, i) => ({
  id: `chart-entry-${i + 1}`,
  tenantId: TENANT,
  chartId: 'chart-1',
  trackId: t.id,
  track: t,
  rank: i + 1,
  previousRank: i + 2,
  score: 100 - i * 3,
}));

function shelfTrack(itemId: string, position: number, t: MusicTrack) {
  return { id: itemId, itemType: 'track' as const, itemId: t.id, position, reasonCode: 'based_on_listening', track: t };
}

export const DEMO_SHELVES: MusicHomeShelf[] = [
  {
    id: 'shelf-1',
    tenantId: TENANT,
    slug: 'personalized-for-you',
    title: 'Made for You',
    shelfType: 'personalized',
    items: [shelfTrack('item-1', 0, DEMO_TRACKS[0]), shelfTrack('item-2', 1, DEMO_TRACKS[1]), shelfTrack('item-3', 2, DEMO_TRACKS[2])],
  },
  {
    id: 'shelf-2',
    tenantId: TENANT,
    slug: 'new-releases',
    title: 'New Releases',
    shelfType: 'new_release',
    items: [
      { id: 'item-4', itemType: 'playlist' as const, itemId: 'playlist-1', position: 0, playlist: DEMO_PLAYLISTS[0] },
      { id: 'item-5', itemType: 'playlist' as const, itemId: 'playlist-2', position: 1, playlist: DEMO_PLAYLISTS[1] },
    ],
  },
  {
    id: 'shelf-3',
    tenantId: TENANT,
    slug: 'ai-generated',
    title: 'AI Generated Hits',
    shelfType: 'ai_generation',
    items: [shelfTrack('item-6', 0, DEMO_TRACKS[10]), shelfTrack('item-7', 1, DEMO_TRACKS[11])],
  },
  {
    id: 'shelf-4',
    tenantId: TENANT,
    slug: 'top-charts',
    title: 'Top Charts',
    shelfType: 'chart',
    items: [shelfTrack('item-8', 0, DEMO_TRACKS[12]), shelfTrack('item-9', 1, DEMO_TRACKS[13]), shelfTrack('item-10', 2, DEMO_TRACKS[14])],
  },
];

export const DEMO_SUGGESTIONS: MusicSearchSuggestion[] = [
  { id: 'sug-1', tenantId: TENANT, suggestionType: 'hot', displayText: 'chill coding', queryText: 'chill', weight: 10 },
  { id: 'sug-2', tenantId: TENANT, suggestionType: 'personalized', displayText: 'Digital Dreams', queryText: 'Digital Dreams', weight: 9 },
  { id: 'sug-3', tenantId: TENANT, suggestionType: 'scene', displayText: 'summer pop', queryText: 'summer', weight: 8 },
  { id: 'sug-4', tenantId: TENANT, suggestionType: 'ai_style', displayText: 'neural electronic', queryText: 'neural', weight: 7 },
  { id: 'sug-5', tenantId: TENANT, suggestionType: 'hot', displayText: 'AI Generated Hits', queryText: 'AI', weight: 6 },
];

export const DEMO_LIBRARY: MusicUserLibraryItem[] = [
  { id: 'lib-1', tenantId: TENANT, userId: USER, itemType: 'track', itemId: 'track-1', source: 'favorite' },
  { id: 'lib-2', tenantId: TENANT, userId: USER, itemType: 'playlist', itemId: 'playlist-2', source: 'collected' },
  { id: 'lib-3', tenantId: TENANT, userId: USER, itemType: 'track', itemId: 'track-11', source: 'favorite' },
];

export const DEMO_HISTORY: MusicListeningHistoryItem[] = DEMO_TRACKS.slice(0, 5).map((t, i) => ({
  trackId: t.id,
  trackTitle: t.title,
  playCount: 12 - i * 2,
  lastPlayedAt: new Date(Date.now() - i * 86400000).toISOString(),
  track: t,
}));

export const DEMO_ENTITLEMENTS: MusicDownloadEntitlement[] = [
  {
    id: 'ent-1',
    tenantId: TENANT,
    userId: USER,
    trackId: 'track-1',
    audioAssetId: 'asset-1',
    quality: 'high',
    status: 'active',
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    track: DEMO_TRACKS[0],
  },
  {
    id: 'ent-2',
    tenantId: TENANT,
    userId: USER,
    trackId: 'track-11',
    audioAssetId: 'asset-11',
    quality: 'standard',
    status: 'expired',
    expiresAt: new Date(Date.now() - 86400000).toISOString(),
    track: DEMO_TRACKS[10],
  },
];

export const DEMO_COMMENTS: MusicComment[] = [
  {
    id: 'comment-1',
    tenantId: TENANT,
    userId: 'demo-user-2',
    resourceType: 'track',
    resourceId: 'track-1',
    body: 'This is on repeat all day.',
    moderationStatus: 'approved',
    likeCount: 4,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'comment-2',
    tenantId: TENANT,
    userId: 'demo-user-3',
    resourceType: 'track',
    resourceId: 'track-1',
    body: 'The bridge is perfect for focused work.',
    moderationStatus: 'approved',
    likeCount: 1,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

export const DEMO_STYLE_PRESETS: MusicAiStylePreset[] = [
  { id: 'preset-1', tenantId: TENANT, slug: 'chill-electronic', title: 'Chill Electronic', styleTags: ['electronic', 'chill', 'ambient'], promptHint: 'relaxed electronic, soft pads', status: 'active' },
  { id: 'preset-2', tenantId: TENANT, slug: 'uplifting-pop', title: 'Uplifting Pop', styleTags: ['pop', 'uplifting', 'summer'], promptHint: 'bright pop chorus', status: 'active' },
  { id: 'preset-3', tenantId: TENANT, slug: 'lofi-coding', title: 'Lo-fi Coding', styleTags: ['lo-fi', 'chill', 'focus'], promptHint: 'lo-fi beats for coding', status: 'active' },
];

export const DEMO_PROMPT_TEMPLATES: MusicAiPromptTemplate[] = [
  { id: 'tmpl-1', tenantId: TENANT, slug: 'coding-anthem', title: 'Coding Anthem', templateText: 'An upbeat electronic anthem about building software at midnight', status: 'active' },
  { id: 'tmpl-2', tenantId: TENANT, slug: 'summer-drive', title: 'Summer Drive', templateText: 'Sunny pop song for a coastal road trip with friends', status: 'active' },
  { id: 'tmpl-3', tenantId: TENANT, slug: 'night-city', title: 'Night City', templateText: 'Moody synth track walking through a neon night city', status: 'active' },
];

export const DEMO_PROVIDERS: MusicAiGenerationProvider[] = [
  {
    id: 'provider-suno',
    tenantId: TENANT,
    providerCode: 'suno',
    displayName: 'Suno',
    providerFamily: 'suno',
    capability: 'text_to_music',
    invocationMode: 'async_task',
    cloudRouterProviderCode: 'suno',
    cloudRouterEndpointKey: 'suno.music.generations.create',
    cloudRouterStandardPath: '/suno/v1/music/generations',
    cloudRouterSdkFamily: 'cloudrouter-open-sdk',
    cloudRouterApiAuthority: 'sdkwork-cloudrouter.ai',
    cloudRouterApiPrefix: '/v1',
    cloudRouterCreateOperationId: 'sunoCreateMusicGeneration',
    cloudRouterRetrieveOperationId: 'sunoRetrieveMusicGeneration',
    cloudRouterRetrieveStandardPath: '/suno/v1/music/generations/{task_id}',
    supportsPolling: true,
    supportsWebhook: true,
    status: 'active',
  },
];

export const DEMO_PROVIDER_MODELS: MusicAiGenerationProviderModel[] = [
  {
    id: 'model-chirp-v4',
    tenantId: TENANT,
    providerId: 'provider-suno',
    providerCode: 'suno',
    modelName: 'chirp-v4',
    displayName: 'Chirp v4',
    capability: 'text_to_music',
    minDurationSeconds: 10,
    maxDurationSeconds: 240,
    maxVariantCount: 4,
    supportedFormats: ['mp3', 'wav'],
    pricingUnit: 'generation',
    status: 'active',
  },
  {
    id: 'model-chirp-v3',
    tenantId: TENANT,
    providerId: 'provider-suno',
    providerCode: 'suno',
    modelName: 'chirp-v3',
    displayName: 'Chirp v3',
    capability: 'lyrics_to_music',
    minDurationSeconds: 10,
    maxDurationSeconds: 120,
    maxVariantCount: 2,
    supportedFormats: ['mp3'],
    pricingUnit: 'generation',
    status: 'active',
  },
];

export function demoVariants(taskId: string, title: string, durationSeconds?: number) {
  return [1, 2].map((n) => ({
    id: `${taskId}-variant-${n}`,
    tenantId: TENANT,
    taskId,
    audioAssetId: `${taskId}-asset-${n}`,
    title: `${title} (v${n})`,
    audio: { kind: 'audio' as const, source: 'generated' as const, mimeType: 'audio/mpeg' },
    durationSeconds: durationSeconds ?? 30,
    moderationStatus: 'approved' as const,
  }));
}

export const DEMO_GENERATIONS: MusicAiGenerationTask[] = [
  {
    id: 'demo-generation-1',
    tenantId: TENANT,
    userId: USER,
    prompt: 'An upbeat electronic anthem about building software at midnight',
    styleTags: ['electronic', 'uplifting'],
    generationMode: 'text_to_music',
    providerCode: 'suno',
    providerModel: 'chirp-v4',
    providerInvocationMode: 'async_task',
    requestedDurationSeconds: 30,
    variantCount: 2,
    status: 'succeeded',
    moderationStatus: 'approved',
    variants: demoVariants('demo-generation-1', 'Midnight Build Anthem', 30),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'demo-generation-2',
    tenantId: TENANT,
    userId: USER,
    prompt: 'Chill lo-fi beats for a rainy coding session',
    styleTags: ['lo-fi', 'chill'],
    generationMode: 'text_to_music',
    providerCode: 'suno',
    providerModel: 'chirp-v4',
    providerInvocationMode: 'async_task',
    requestedDurationSeconds: 30,
    variantCount: 2,
    status: 'running',
    moderationStatus: 'pending',
    variants: [],
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export const DEMO_EVENTS: MusicAiGenerationProviderEvent[] = [
  {
    id: 'event-1',
    tenantId: TENANT,
    taskId: 'demo-generation-1',
    providerCode: 'suno',
    eventType: 'task.created',
    source: 'start',
    providerStatus: 'submitted',
    statusBefore: 'queued',
    statusAfter: 'submitted',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'event-2',
    tenantId: TENANT,
    taskId: 'demo-generation-1',
    providerCode: 'suno',
    eventType: 'task.succeeded',
    source: 'poll',
    providerStatus: 'succeeded',
    statusBefore: 'running',
    statusAfter: 'succeeded',
    hasOutputs: true,
    createdAt: new Date(Date.now() - 86300000).toISOString(),
  },
];

export const DEMO_NOTIFICATIONS: MusicAiGenerationNotification[] = [
  {
    id: 'notif-1',
    tenantId: TENANT,
    userId: USER,
    taskId: 'demo-generation-1',
    notificationType: 'generation.succeeded',
    title: 'Your song is ready',
    body: 'Midnight Build Anthem finished generating.',
    status: 'unread',
    createdAt: new Date(Date.now() - 86000000).toISOString(),
  },
  {
    id: 'notif-2',
    tenantId: TENANT,
    userId: USER,
    taskId: 'demo-generation-2',
    notificationType: 'generation.running',
    title: 'Generation in progress',
    body: 'Chill lo-fi beats is still rendering.',
    status: 'unread',
    createdAt: new Date(Date.now() - 3000000).toISOString(),
  },
];

export const DEMO_SESSIONS: MusicPlaybackSession[] = [
  {
    id: 'session-demo-1',
    tenantId: TENANT,
    userId: USER,
    deviceId: 'pc-web-demo-device',
    currentTrackId: 'track-1',
    queue: ['track-1', 'track-2'],
    positionMs: 0,
    playbackState: 'paused',
  },
];

export function demoSearchResults(q: string, type?: string): MusicSearchResult[] {
  const needle = q.trim().toLowerCase();
  const matches = (value?: string) => !needle || (value ?? '').toLowerCase().includes(needle);
  const results: MusicSearchResult[] = [];
  if (!type || type === 'track') {
    for (const t of DEMO_TRACKS.filter((x) => matches(x.title) || matches(x.artistName) || (x.tags ?? []).some((tag) => matches(tag)))) {
      results.push({ resourceType: 'track', resourceId: t.id, title: t.title, subtitle: t.artistName, track: t });
    }
  }
  if (!type || type === 'artist') {
    for (const a of DEMO_ARTISTS.filter((x) => matches(x.name))) {
      results.push({ resourceType: 'artist', resourceId: a.id, title: a.name, subtitle: a.bio, artist: a });
    }
  }
  if (!type || type === 'album') {
    for (const a of DEMO_ALBUMS.filter((x) => matches(x.title))) {
      results.push({ resourceType: 'album', resourceId: a.id, title: a.title, subtitle: a.artistId, album: a });
    }
  }
  if (!type || type === 'playlist') {
    for (const p of DEMO_PLAYLISTS.filter((x) => matches(x.title) || matches(x.description))) {
      results.push({ resourceType: 'playlist', resourceId: p.id, title: p.title, subtitle: p.description, playlist: p });
    }
  }
  if (!type || type === 'chart') {
    for (const c of DEMO_CHARTS.filter((x) => matches(x.title))) {
      results.push({ resourceType: 'chart', resourceId: c.id, title: c.title, subtitle: c.chartType });
    }
  }
  return results;
}
