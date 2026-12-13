"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/bootstrap/runtimeBundle.ts
var runtimeBundle_exports = {};
__export(runtimeBundle_exports, {
  MUSIC_MP_IMPLEMENTED_ROUTE_IDS: () => MUSIC_MP_IMPLEMENTED_ROUTE_IDS,
  MUSIC_MP_ROUTE_CONTRIBUTIONS: () => MUSIC_MP_ROUTE_CONTRIBUTIONS,
  MUSIC_MP_TAB_BAR: () => MUSIC_MP_TAB_BAR,
  composeMusicMpAppJson: () => composeMusicMpAppJson2,
  composeMusicMpAppJsonProjection: () => composeMusicMpAppJsonProjection,
  createMusicMpRuntime: () => createMusicMpRuntime,
  followPlaylist: () => followPlaylist,
  getMusicMpRuntime: () => getMusicMpRuntime,
  loadArtistPageData: () => loadArtistPageData2,
  loadChartPageData: () => loadChartPageData2,
  loadCreatePageOptions: () => loadCreatePageOptions2,
  loadDiscoverPageData: () => loadDiscoverPageData,
  loadGenerationPageData: () => loadGenerationPageData2,
  loadHomePageData: () => loadHomePageData2,
  loadLibraryPageData: () => loadLibraryPageData2,
  loadNotificationsPageData: () => loadNotificationsPageData2,
  loadPlaylistPageData: () => loadPlaylistPageData2,
  loadProfilePageData: () => loadProfilePageData2,
  loadSearchPageData: () => loadSearchPageData2,
  loadTrackPageData: () => loadTrackPageData2,
  postComment: () => postComment,
  resolveMusicMpMessage: () => resolveMusicMpMessage,
  submitGeneration: () => submitGeneration2,
  toggleLike: () => toggleLike
});
module.exports = __toCommonJS(runtimeBundle_exports);

// <define:__MUSIC_MP_RUNTIME_ENV__>
var define_MUSIC_MP_RUNTIME_ENV_default = { SDKWORK_ACCESS_TOKEN: "", SDKWORK_API_BASE_URL: "http://127.0.0.1:18080", SDKWORK_APP_API_BASE_URL: "http://127.0.0.1:18080", SDKWORK_APP_ID: "sdkwork-music", SDKWORK_DEPLOYMENT_PROFILE: "standalone", SDKWORK_ENVIRONMENT: "development", SDKWORK_PROFILE_ID: "standalone.development", SDKWORK_RUNTIME_TARGET: "mini-program" };

// packages/sdkwork-music-mp-core/src/demo/data.ts
var DEMO_TRACKS = [
  { id: "track-1", artistId: "artist-1", artistName: "The SDK Workers", albumId: "album-1", albumTitle: "Digital Dreams", slug: "digital-dreams", title: "Digital Dreams", durationSeconds: 245, status: "published", tags: ["electronic", "ambient"] },
  { id: "track-2", artistId: "artist-2", artistName: "Code Beats", albumTitle: "Algorithm Rhythms", slug: "algorithm-rhythms", title: "Algorithm Rhythms", durationSeconds: 198, status: "published", tags: ["hip-hop", "tech"] },
  { id: "track-3", artistId: "artist-3", artistName: "Binary Band", albumTitle: "Pixel Perfect", slug: "pixel-perfect", title: "Pixel Perfect", durationSeconds: 312, status: "published", tags: ["rock", "digital"] },
  { id: "track-11", artistId: "ai-artist-1", artistName: "AI Composer", slug: "neural-symphony", title: "Neural Symphony", durationSeconds: 278, status: "published", tags: ["ai-generated", "classical"] },
  { id: "track-12", artistId: "ai-artist-2", artistName: "Deep Learning Beats", slug: "gradient-descent-groove", title: "Gradient Descent Groove", durationSeconds: 224, status: "published", tags: ["ai-generated", "dance"] },
  { id: "track-13", artistId: "artist-4", artistName: "Cloud Nine", albumTitle: "Sky High", slug: "cloud-walker", title: "Cloud Walker", durationSeconds: 195, status: "published", tags: ["pop"] }
];
var DEMO_ARTISTS = [
  { id: "artist-1", slug: "the-sdk-workers", name: "The SDK Workers", bio: "Compiling melodies since 2024." },
  { id: "ai-artist-1", slug: "ai-composer", name: "AI Composer", bio: "Neural harmony project." }
];
var DEMO_PLAYLISTS = [
  { id: "playlist-1", slug: "summer-vibes", title: "Summer Vibes 2026", description: "The hottest tracks for summer", trackIds: ["track-1", "track-11", "track-13"] },
  { id: "playlist-2", slug: "chill-coding", title: "Chill Coding Sessions", description: "Perfect background music for coding", trackIds: ["track-2", "track-3"] }
];
function shelf(id, slug, title, shelfType, items) {
  return { id, slug, title, shelfType, items };
}
var DEMO_SHELVES = [
  shelf("shelf-1", "personalized-for-you", "Made for You", "personalized", DEMO_TRACKS.slice(0, 3).map((t, i) => ({ id: `item-${i + 1}`, itemType: "track", itemId: t.id, position: i, track: t }))),
  shelf("shelf-2", "new-releases", "New Releases", "new_release", DEMO_PLAYLISTS.map((p, i) => ({ id: `item-p${i}`, itemType: "playlist", itemId: p.id, position: i, playlist: p }))),
  shelf("shelf-3", "ai-generated", "AI Generated Hits", "ai_generation", [DEMO_TRACKS[3], DEMO_TRACKS[4]].map((t, i) => ({ id: `item-ai${i}`, itemType: "track", itemId: t?.id ?? "", position: i, track: t })))
];
var DEMO_CHART = { id: "chart-top", slug: "top-100", title: "Top Charts", chartType: "top", status: "published" };
var DEMO_CHART_ENTRIES = DEMO_TRACKS.map((t, i) => ({ id: `entry-${i + 1}`, chartId: DEMO_CHART.id, trackId: t.id, track: t, rank: i + 1, score: String(1e3 - i * 37) }));
var DEMO_LIBRARY = [
  { id: "lib-1", itemType: "track", itemId: "track-1", source: "like" },
  { id: "lib-2", itemType: "artist", itemId: "artist-1", source: "follow" }
];
var DEMO_HISTORY = DEMO_TRACKS.slice(0, 3).map((t) => ({ trackId: t.id, trackTitle: t.title, playCount: 3, lastPlayedAt: "2026-12-01T00:00:00Z", track: t }));
var DEMO_ENTITLEMENTS = [{ id: "ent-1", trackId: "track-1", quality: "lossless", status: "active", track: DEMO_TRACKS[0] }];
var DEMO_COMMENTS = [{ id: "comment-1", resourceType: "track", resourceId: "track-1", body: "Clean synth work.", likeCount: 4, createdAt: "2026-12-02T00:00:00Z" }];
var DEMO_GENERATIONS = [{ id: "gen-demo-1", prompt: "Upbeat summer pop", generationMode: "simple", status: "succeeded", requestedDurationSeconds: 30, variants: [{ id: "variant-1", taskId: "gen-demo-1", title: "Upbeat summer pop (variant 1)", durationSeconds: 30 }] }];
var DEMO_NOTIFICATIONS = [{ id: "notif-1", taskId: "gen-demo-1", notificationType: "generation_succeeded", title: "Your generation is ready", body: "Upbeat summer pop finished.", status: "unread" }];
function demoSearchResults(q) {
  const needle = q.trim().toLowerCase();
  const tracks = DEMO_TRACKS.filter((t) => !needle || t.title.toLowerCase().includes(needle) || (t.artistName ?? "").toLowerCase().includes(needle));
  return tracks.map((t) => ({ resourceType: "track", resourceId: t.id, title: t.title, subtitle: t.artistName, track: t }));
}
function demoSuggestions(q) {
  const base = q.trim() || "Digital Dreams";
  return [{ id: "sug-1", suggestionType: "query", displayText: base, queryText: base, weight: 1 }, { id: "sug-2", suggestionType: "query", displayText: `${base} playlist`, queryText: base, weight: 1 }];
}

// packages/sdkwork-music-mp-core/src/demo/demoApi.ts
function createDemoMusicApiPort() {
  const library = [...DEMO_LIBRARY];
  const generations = [...DEMO_GENERATIONS];
  return {
    async getHomeShelves() {
      return DEMO_SHELVES;
    },
    async search(q) {
      return demoSearchResults(q);
    },
    async getSearchSuggestions(q) {
      return demoSuggestions(q);
    },
    async listTracks() {
      return DEMO_TRACKS;
    },
    async getTrack(id) {
      return DEMO_TRACKS.find((t) => t.id === id) ?? DEMO_TRACKS[0] ?? { id, title: "Digital Dreams" };
    },
    async listArtists() {
      return DEMO_ARTISTS;
    },
    async getArtist(id) {
      return DEMO_ARTISTS.find((a) => a.id === id) ?? DEMO_ARTISTS[0] ?? { id, name: "The SDK Workers" };
    },
    async listPlaylists() {
      return DEMO_PLAYLISTS;
    },
    async getPlaylist(id) {
      return DEMO_PLAYLISTS.find((p) => p.id === id) ?? DEMO_PLAYLISTS[0] ?? { id, title: "Summer Vibes 2026" };
    },
    async getPlaylistTracks(id) {
      const p = await this.getPlaylist(id);
      return (p.trackIds ?? []).map((tid) => DEMO_TRACKS.find((t) => t.id === tid)).filter((t) => Boolean(t));
    },
    async followPlaylist(id, source) {
      const item = { id: `lib-follow-${id}`, itemType: "playlist", itemId: id, source: source ?? "follow" };
      library.push(item);
      return item;
    },
    async listCharts() {
      return [DEMO_CHART];
    },
    async getChart() {
      return DEMO_CHART_ENTRIES;
    },
    async listLibraryItems() {
      return library;
    },
    async createLibraryItem(itemType, itemId, source) {
      const item = { id: `lib-${itemId}`, itemType, itemId, source: source ?? "like" };
      library.push(item);
      return item;
    },
    async removeLibraryItem(itemId) {
      const i = library.findIndex((x) => x.itemId === itemId);
      if (i >= 0) library.splice(i, 1);
    },
    async listListeningHistory() {
      return DEMO_HISTORY;
    },
    async listDownloadEntitlements() {
      return DEMO_ENTITLEMENTS;
    },
    async listComments() {
      return DEMO_COMMENTS;
    },
    async createComment(input) {
      return { id: `comment-${Date.now()}`, ...input };
    },
    async createContentReport() {
      return "report-demo-1";
    },
    async listStylePresets() {
      return [{ id: "style-pop", slug: "pop", title: "Pop", styleTags: ["pop"] }, { id: "style-electronic", slug: "electronic", title: "Electronic", styleTags: ["electronic", "ambient"] }];
    },
    async listProviderModels() {
      return [{ id: "model-1", providerCode: "sdkwork-music", modelName: "music-v1", displayName: "Music v1", minDurationSeconds: 10, maxDurationSeconds: 120 }];
    },
    async listGenerations() {
      return generations;
    },
    async getGeneration(id) {
      return generations.find((g) => g.id === id) ?? generations[0] ?? { id, status: "succeeded" };
    },
    async createGeneration(input) {
      const task = { id: `gen-demo-${generations.length + 1}`, prompt: input.prompt, lyricsPrompt: input.lyricsPrompt, styleTags: input.styleTags, generationMode: input.generationMode, providerModel: input.providerModel, status: "succeeded", requestedDurationSeconds: input.requestedDurationSeconds, variants: [{ id: `variant-${generations.length + 1}`, title: input.prompt || "Generated track", durationSeconds: input.requestedDurationSeconds ?? 30 }] };
      generations.unshift(task);
      return task;
    },
    async listNotifications() {
      return DEMO_NOTIFICATIONS;
    },
    async markNotificationRead() {
      return void 0;
    },
    async createPlaybackSession(input) {
      return { id: "session-demo-1", ...input };
    },
    async createPlayEvent() {
      return "play-event-demo-1";
    }
  };
}

// packages/sdkwork-music-mp-core/src/session/sessionStore.ts
function createInMemoryMusicSessionStore(initialAccessToken = "") {
  let snapshot = { accessToken: initialAccessToken };
  return {
    getAccessToken: () => snapshot.accessToken,
    getRefreshToken: () => snapshot.refreshToken,
    setTokens: (next) => {
      snapshot = { ...next };
    },
    clear: () => {
      snapshot = { accessToken: "" };
    }
  };
}
function formatDurationSeconds(seconds) {
  if (seconds === void 0 || !Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

// packages/sdkwork-music-mp-core/src/routes/routeContributions.ts
var MUSIC_MP_ROUTE_CONTRIBUTIONS = [
  { id: "app.music.home.home", surface: "app", domain: "music", capability: "home", screen: "home", titleKey: "music.home.title", auth: "public", pageKind: "home", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/home/index" } },
  { id: "app.music.search.search", surface: "app", domain: "music", capability: "search", screen: "search", titleKey: "music.search.title", auth: "public", pageKind: "search", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/search/index" } },
  { id: "app.music.create.create", surface: "app", domain: "music", capability: "create", screen: "create", titleKey: "music.create.title", auth: "required", pageKind: "create", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/create/index" } },
  { id: "app.music.library.library", surface: "app", domain: "music", capability: "library", screen: "library", titleKey: "music.library.title", auth: "required", pageKind: "library", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/library/index" } },
  { id: "app.music.profile.profile", surface: "app", domain: "music", capability: "profile", screen: "profile", titleKey: "music.profile.title", auth: "required", pageKind: "profile", tab: true, miniProgram: { rootPackage: true, pagePath: "pages/profile/index" } },
  { id: "app.music.player.track", surface: "app", domain: "music", capability: "player", screen: "track", titleKey: "music.player.track.title", auth: "public", pageKind: "track", miniProgram: { subpackage: "player", pagePath: "pages/track/index" } },
  { id: "app.music.library.playlist", surface: "app", domain: "music", capability: "library", screen: "playlist", titleKey: "music.library.playlist.title", auth: "public", pageKind: "playlist", miniProgram: { subpackage: "library", pagePath: "pages/playlist/index" } },
  { id: "app.music.discover.chart", surface: "app", domain: "music", capability: "discover", screen: "chart", titleKey: "music.discover.chart.title", auth: "public", pageKind: "chart", miniProgram: { subpackage: "discover", pagePath: "pages/chart/index" } },
  { id: "app.music.discover.artist", surface: "app", domain: "music", capability: "discover", screen: "artist", titleKey: "music.discover.artist.title", auth: "public", pageKind: "artist", miniProgram: { subpackage: "discover", pagePath: "pages/artist/index" } },
  { id: "app.music.create.generation", surface: "app", domain: "music", capability: "create", screen: "generation", titleKey: "music.create.generation.title", auth: "required", pageKind: "generation", miniProgram: { subpackage: "create", pagePath: "pages/generation/index" } },
  { id: "app.music.profile.notifications", surface: "app", domain: "music", capability: "profile", screen: "notifications", titleKey: "music.profile.notifications.title", auth: "required", pageKind: "notifications", miniProgram: { subpackage: "library", pagePath: "pages/notifications/index" } }
];

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/home/home.ts
var musicHomeEnUs = { "music.home.title": "Home", "music.tab.home": "Home" };

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/search/search.ts
var musicSearchEnUs = { "music.search.title": "Search", "music.tab.search": "Search", "music.search.placeholder": "Search tracks, artists, playlists" };

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/create/create.ts
var musicCreateEnUs = { "music.create.title": "Create", "music.tab.create": "Create", "music.create.generate": "Generate" };

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/library/library.ts
var musicLibraryEnUs = { "music.library.title": "Library", "music.tab.library": "Library", "music.library.playlist.title": "Playlist" };

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/profile/profile.ts
var musicProfileEnUs = { "music.profile.title": "Profile", "music.tab.profile": "Mine", "music.profile.notifications.title": "Notifications" };

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/player/player.ts
var musicPlayerEnUs = { "music.player.track.title": "Now Playing" };

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/discover/discover.ts
var musicDiscoverEnUs = { "music.discover.chart.title": "Charts", "music.discover.artist.title": "Artist" };

// packages/sdkwork-music-mp-commons/src/i18n/en-US/music/generation/generation.ts
var musicGenerationEnUs = { "music.create.generation.title": "Generation" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/home/home.ts
var musicHomeZhCn = { "music.home.title": "\u9996\u9875", "music.tab.home": "\u9996\u9875" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/search/search.ts
var musicSearchZhCn = { "music.search.title": "\u641C\u7D22", "music.tab.search": "\u641C\u7D22", "music.search.placeholder": "\u641C\u7D22\u6B4C\u66F2\u3001\u827A\u4EBA\u3001\u6B4C\u5355" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/create/create.ts
var musicCreateZhCn = { "music.create.title": "\u521B\u4F5C", "music.tab.create": "\u521B\u4F5C", "music.create.generate": "\u751F\u6210" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/library/library.ts
var musicLibraryZhCn = { "music.library.title": "\u8D44\u6599\u5E93", "music.tab.library": "\u8D44\u6599\u5E93", "music.library.playlist.title": "\u6B4C\u5355" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/profile/profile.ts
var musicProfileZhCn = { "music.profile.title": "\u6211\u7684", "music.tab.profile": "\u6211\u7684", "music.profile.notifications.title": "\u901A\u77E5" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/player/player.ts
var musicPlayerZhCn = { "music.player.track.title": "\u6B63\u5728\u64AD\u653E" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/discover/discover.ts
var musicDiscoverZhCn = { "music.discover.chart.title": "\u6392\u884C\u699C", "music.discover.artist.title": "\u827A\u4EBA" };

// packages/sdkwork-music-mp-commons/src/i18n/zh-CN/music/generation/generation.ts
var musicGenerationZhCn = { "music.create.generation.title": "\u751F\u6210\u7ED3\u679C" };

// packages/sdkwork-music-mp-commons/src/i18n/index.ts
var MUSIC_MP_MESSAGES = {
  "en-US": { ...musicHomeEnUs, ...musicSearchEnUs, ...musicCreateEnUs, ...musicLibraryEnUs, ...musicProfileEnUs, ...musicPlayerEnUs, ...musicDiscoverEnUs, ...musicGenerationEnUs },
  "zh-CN": { ...musicHomeZhCn, ...musicSearchZhCn, ...musicCreateZhCn, ...musicLibraryZhCn, ...musicProfileZhCn, ...musicPlayerZhCn, ...musicDiscoverZhCn, ...musicGenerationZhCn }
};
function resolveMusicMpMessage(locale, key) {
  const table = MUSIC_MP_MESSAGES[locale] ?? MUSIC_MP_MESSAGES["en-US"] ?? {};
  return table[key] ?? key;
}
function resolveMusicMpLocale(language) {
  return /^zh/iu.test(language ?? "") ? "zh-CN" : "en-US";
}

// packages/sdkwork-music-mp-discovery/src/services/discoveryService.ts
async function loadHomePageData(api) {
  const shelves = await api.getHomeShelves();
  const charts = await api.listCharts().catch(() => []);
  return { title: "Home", chartId: charts[0]?.id ?? "", shelves: shelves.map((s) => ({ id: s.id, title: s.title, shelfType: s.shelfType ?? "", items: (s.items ?? []).map((i) => ({ id: i.itemId, itemId: i.itemId, itemType: i.itemType, title: i.track?.title ?? i.playlist?.title ?? i.itemId, subtitle: i.track?.artistName ?? i.playlist?.description ?? "", durationText: i.track ? formatDurationSeconds(i.track.durationSeconds) : "" })) })) };
}
async function loadSearchPageData(api, q = "") {
  const [results, suggestions] = await Promise.all([api.search(q), api.getSearchSuggestions(q)]);
  return { query: q, suggestions: suggestions.map((s) => ({ id: s.id, text: s.displayText, queryText: s.queryText })), results: results.map((r) => ({ id: r.resourceId, resourceType: r.resourceType, title: r.title, subtitle: r.subtitle ?? r.track?.artistName ?? "", durationText: r.track ? formatDurationSeconds(r.track.durationSeconds) : "" })) };
}
async function loadChartPageData(api, chartId) {
  const charts = await api.listCharts();
  const id = chartId ?? charts[0]?.id ?? "";
  const entries = id ? await api.getChart(id) : [];
  return { title: charts.find((c) => c.id === id)?.title ?? "Charts", chartId: id, entries: entries.map((e) => ({ id: e.id, trackId: e.trackId ?? e.track?.id ?? "", rank: e.rank ?? 0, title: e.track?.title ?? e.trackId ?? "", subtitle: e.track?.artistName ?? "", durationText: e.track ? formatDurationSeconds(e.track.durationSeconds) : "" })) };
}
async function loadArtistPageData(api, artistId) {
  const artists = await api.listArtists();
  const artist = await api.getArtist(artistId ?? artists[0]?.id ?? "");
  const tracks = (await api.listTracks()).filter((t) => !artistId || t.artistId === artist.id || t.artistName === artist.name);
  return { artist: { id: artist.id, name: artist.name, bio: artist.bio ?? "" }, tracks: tracks.map((t) => ({ id: t.id, title: t.title, subtitle: t.artistName ?? "", durationText: formatDurationSeconds(t.durationSeconds) })) };
}

// packages/sdkwork-music-mp-create/src/services/createService.ts
function createDefaultCreateFormState() {
  return { generationMode: "simple", prompt: "", lyricsPrompt: "", styleTags: ["pop"], instrumental: false, durationSeconds: 30, providerModel: "", variantCount: 1 };
}
function buildGenerationCommand(form) {
  return { prompt: form.prompt.trim(), lyricsPrompt: form.generationMode === "custom" ? form.lyricsPrompt.trim() : void 0, styleTags: [...form.styleTags], generationMode: form.generationMode, providerModel: form.providerModel || void 0, requestedDurationSeconds: form.durationSeconds, variantCount: form.variantCount, instrumental: form.instrumental };
}
var GENERATION_TERMINAL_STATUSES = ["succeeded", "failed", "cancelled"];
function isGenerationTerminal(status) {
  return status !== void 0 && GENERATION_TERMINAL_STATUSES.includes(status);
}
async function loadCreatePageOptions(api) {
  const [stylePresets, providerModels, myGenerations] = await Promise.all([api.listStylePresets(), api.listProviderModels(), api.listGenerations()]);
  return { form: createDefaultCreateFormState(), stylePresets: stylePresets.map((s) => ({ id: s.id, title: s.title, slug: s.slug ?? "", selected: false })), providerModels: providerModels.map((m) => ({ id: m.id, label: m.displayName ?? m.modelName ?? m.id })), myGenerations: myGenerations.map((g) => ({ id: g.id, title: g.prompt ?? "Generation", status: g.status ?? "" })) };
}
async function submitGeneration(api, form) {
  return api.createGeneration(buildGenerationCommand(form));
}
async function loadGenerationPageData(api, generationId) {
  const task = generationId ? await api.getGeneration(generationId) : (await api.listGenerations())[0] ?? await api.createGeneration({ prompt: "Demo generation", generationMode: "simple" });
  return { generation: { id: task.id, title: task.prompt ?? "Generation", status: task.status ?? "", generationMode: task.generationMode ?? "", prompt: task.prompt ?? "" }, terminal: isGenerationTerminal(task.status), variants: (task.variants ?? []).map((v) => ({ id: v.id, title: v.title ?? v.id, durationText: `${v.durationSeconds ?? 30}s` })) };
}

// packages/sdkwork-music-mp-library/src/services/libraryService.ts
function buildLikePayload(itemType, itemId) {
  return { itemType, itemId, source: "like" };
}
function buildFollowPayload(itemType, itemId) {
  return { itemType, itemId, source: "follow" };
}
function buildCommentPayload(resourceType, resourceId, body) {
  return { resourceType, resourceId, body: body.trim() };
}
async function loadLibraryPageData(api) {
  const [items, history, playlists, generations, entitlements] = await Promise.all([api.listLibraryItems(), api.listListeningHistory(), api.listPlaylists(), api.listGenerations(), api.listDownloadEntitlements()]);
  return {
    saved: items.map((i) => ({ id: i.id, title: i.itemId, subtitle: i.itemType })),
    history: history.map((h) => ({ id: h.trackId, title: h.trackTitle ?? h.track?.title ?? h.trackId, subtitle: `Played ${h.playCount ?? 0} times`, durationText: h.track ? formatDurationSeconds(h.track.durationSeconds) : "" })),
    playlists: playlists.map((p) => ({ id: p.id, title: p.title, subtitle: p.description ?? "" })),
    generations: generations.map((g) => ({ id: g.id, title: g.prompt ?? "Generation", subtitle: g.status ?? "" })),
    entitlements: entitlements.map((e) => ({ id: e.id, title: e.track?.title ?? e.trackId ?? e.id, subtitle: `${e.quality ?? ""} \xB7 ${e.status ?? ""}` }))
  };
}
async function loadPlaylistPageData(api, playlistId) {
  const playlist = await api.getPlaylist(playlistId ?? (await api.listPlaylists())[0]?.id ?? "");
  const tracks = await api.getPlaylistTracks(playlist.id);
  return { playlist: { id: playlist.id, title: playlist.title, description: playlist.description ?? "" }, tracks: tracks.map((t) => ({ id: t.id, title: t.title, subtitle: t.artistName ?? "", durationText: formatDurationSeconds(t.durationSeconds) })) };
}
async function loadProfilePageData(api) {
  const [entitlements, notifications] = await Promise.all([api.listDownloadEntitlements(), api.listNotifications()]);
  return { entitlements: entitlements.map((e) => ({ id: e.id, title: e.track?.title ?? e.id, subtitle: e.status ?? "" })), unreadCount: notifications.filter((n) => n.status !== "read").length, demoMode: true };
}
async function loadNotificationsPageData(api) {
  const notifications = await api.listNotifications();
  return { notifications: notifications.map((n) => ({ id: n.id, title: n.title, subtitle: n.body ?? "", status: n.status ?? "", taskId: n.taskId ?? "" })) };
}

// packages/sdkwork-music-mp-player/src/services/playerService.ts
async function loadTrackPageData(api, trackId) {
  const track = await api.getTrack(trackId ?? (await api.listTracks())[0]?.id ?? "");
  const comments = await api.listComments("track", track.id);
  return {
    track: { id: track.id, title: track.title, artistName: track.artistName ?? "", albumTitle: track.albumTitle ?? "", durationText: formatDurationSeconds(track.durationSeconds), tags: track.tags ?? [] },
    comments: comments.map((c) => ({ id: c.id, body: c.body, subtitle: `Likes ${c.likeCount ?? 0}` }))
  };
}

// packages/sdkwork-music-mp-host/src/weixin/wx.ts
function getWx() {
  return typeof wx !== "undefined" ? wx : void 0;
}
function normalizeHostError(error) {
  const message = error instanceof Error ? error.message : String(error);
  if (/cancel/iu.test(message)) return { code: "cancelled", message };
  return { code: "unavailable", message };
}

// packages/sdkwork-music-mp-host/src/weixin/index.ts
function createWeixinHostAdapters() {
  const capabilities = /* @__PURE__ */ new Set(["platformLogin", "secureStorage", "share", "networkStatus", "haptics", "navigation"]);
  return {
    capabilities,
    hasCapability: (c) => capabilities.has(c),
    async platformLogin() {
      const api = getWx();
      if (!api) return { ok: false, error: { code: "unsupported", message: "WeChat login is unavailable" } };
      try {
        const result = await api.login({ timeout: 1e4 });
        const code = (result.code ?? "").trim();
        if (!code) return { ok: false, error: { code: "invalid-state", message: "WeChat login returned no code" } };
        return { ok: true, value: code };
      } catch (error) {
        return { ok: false, error: normalizeHostError(error) };
      }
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
      return new Promise((resolve) => {
        api.getNetworkType({ success: (res) => resolve({ ok: true, value: res.networkType !== "none" }), fail: () => resolve({ ok: false, error: { code: "unavailable", message: "Network status unavailable" } }) });
      });
    },
    haptics() {
      const api = getWx();
      if (!api) return { ok: false, error: { code: "unsupported", message: "Haptics unavailable" } };
      api.vibrateShort({ type: "light" });
      return { ok: true, value: true };
    },
    navigateTo(path) {
      const api = getWx();
      if (!api) return { ok: false, error: { code: "unsupported", message: "Navigation unavailable" } };
      api.navigateTo({ url: path.startsWith("/") ? path : `/${path}` });
      return { ok: true, value: true };
    },
    navigateBack() {
      const api = getWx();
      if (!api) return { ok: false, error: { code: "unsupported", message: "Navigation unavailable" } };
      api.navigateBack({ delta: 1 });
      return { ok: true, value: true };
    },
    reLaunch(path) {
      const api = getWx();
      if (!api) return { ok: false, error: { code: "unsupported", message: "Navigation unavailable" } };
      api.reLaunch({ url: path.startsWith("/") ? path : `/${path}` });
      return { ok: true, value: true };
    },
    stopPullDownRefresh() {
      getWx()?.stopPullDownRefresh();
    }
  };
}

// packages/sdkwork-music-mp-host/src/weixin/musicApiAdapter.ts
function createWeixinMusicApiPort(options) {
  const base = options.baseUrl.replace(/\/+$/u, "");
  async function call(method, path, data) {
    const api = getWx();
    if (!api) throw new Error("wx.request is unavailable");
    const token = options.session.getAccessToken();
    const header = { "content-type": "application/json" };
    if (token) {
      header.Authorization = `Bearer ${token}`;
      header["Access-Token"] = token;
    }
    const envelope = await new Promise((resolve, reject) => {
      api.request({
        url: `${base}${path}`,
        method,
        data,
        header,
        timeout: 15e3,
        success: (res) => {
          const body = res.data;
          if (res.statusCode >= 200 && res.statusCode < 300 && body && typeof body === "object" && "data" in body) resolve(body);
          else reject(new Error(`Music API ${method} ${path} failed with HTTP ${res.statusCode}`));
        },
        fail: (err) => reject(new Error(err.errMsg ?? `Music API ${method} ${path} failed`))
      });
    });
    if (envelope.code !== 0) throw new Error(`Music API ${path} returned code ${envelope.code} (${envelope.traceId})`);
    return envelope.data;
  }
  function list(path) {
    return call("GET", path).then((d) => d.items ?? []);
  }
  function item(path) {
    return call("GET", path).then((d) => {
      if (!d.item) throw new Error(`Music API ${path} returned no item`);
      return d.item;
    });
  }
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
    followPlaylist: async (id, source) => (await call("POST", `/app/v3/api/music/playlists/${encodeURIComponent(id)}/follow`, { source: source ?? "follow" })).item ?? { id, itemType: "playlist", itemId: id },
    listCharts: () => list("/app/v3/api/music/charts?page=0&page_size=20"),
    getChart: (id) => list(`/app/v3/api/music/charts/${encodeURIComponent(id)}?page=0&page_size=100`),
    listLibraryItems: () => list("/app/v3/api/music/library/items?page=0&page_size=50"),
    createLibraryItem: async (itemType, itemId, source) => (await call("POST", "/app/v3/api/music/library/items", { itemType, itemId, source: source ?? "like" })).item ?? { id: itemId, itemType, itemId },
    removeLibraryItem: async (id) => {
      await call("DELETE", `/app/v3/api/music/library/items/${encodeURIComponent(id)}`);
    },
    listListeningHistory: () => list("/app/v3/api/music/listening_history?page=0&page_size=50"),
    listDownloadEntitlements: () => list("/app/v3/api/music/downloads/entitlements?page=0&page_size=50"),
    listComments: (rt, rid) => list(`/app/v3/api/music/comments?resourceType=${encodeURIComponent(rt)}&resourceId=${encodeURIComponent(rid)}&page=0&page_size=50`),
    createComment: async (input) => (await call("POST", "/app/v3/api/music/comments", input)).item ?? { id: "", ...input },
    createContentReport: async (resourceType, resourceId, reasonCode) => {
      const d = await call("POST", "/app/v3/api/music/content_reports", { resourceType, resourceId, reasonCode });
      return d.resourceId ?? "";
    },
    listStylePresets: () => list("/app/v3/api/music/generations/style_presets?page=0&page_size=50"),
    listProviderModels: () => list("/app/v3/api/music/generations/provider_models?page=0&page_size=50"),
    listGenerations: () => list("/app/v3/api/music/generations?page=0&page_size=50"),
    getGeneration: (id) => item(`/app/v3/api/music/generations/${encodeURIComponent(id)}`),
    createGeneration: async (input) => (await call("POST", "/app/v3/api/music/generations", input)).item ?? { id: "", ...input },
    listNotifications: () => list("/app/v3/api/music/generations/notifications?page=0&page_size=50"),
    markNotificationRead: async (id) => {
      await call("PATCH", `/app/v3/api/music/generations/notifications/${encodeURIComponent(id)}`, { status: "read" });
    },
    createPlaybackSession: async (input) => (await call("POST", "/app/v3/api/music/playback/sessions", input)).item ?? { id: "", ...input },
    createPlayEvent: async (input) => {
      const d = await call("POST", "/app/v3/api/music/play_events", input);
      return d.resourceId ?? "";
    }
  };
}

// src/bootstrap/environment.ts
var MUSIC_MP_RUNTIME_ENV = define_MUSIC_MP_RUNTIME_ENV_default;

// src/bootstrap/wxProbe.ts
function getWxForPort() {
  const candidate = globalThis.wx;
  return candidate;
}

// src/bootstrap/sdkClients.ts
function createMusicApiPort(session = createInMemoryMusicSessionStore(MUSIC_MP_RUNTIME_ENV.SDKWORK_ACCESS_TOKEN)) {
  const demo = createDemoMusicApiPort();
  const baseUrl = MUSIC_MP_RUNTIME_ENV.SDKWORK_APP_API_BASE_URL || MUSIC_MP_RUNTIME_ENV.SDKWORK_API_BASE_URL;
  const hasRuntime = getWxForPort() !== void 0 && Boolean(session.getAccessToken()) && Boolean(baseUrl);
  if (!hasRuntime) return demo;
  const primary = createWeixinMusicApiPort({ baseUrl, session });
  return withDemoFallback(primary, demo);
}
function withDemoFallback(primary, fallback) {
  const wrap = (fn) => primary ? fn(primary).catch(() => fn(fallback)) : fn(fallback);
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
    createPlayEvent: (input) => wrap((p) => p.createPlayEvent(input))
  };
}

// src/bootstrap/iamRuntime.ts
function createMusicMpSessionRuntime(initialAccessToken = "") {
  const session = createInMemoryMusicSessionStore(initialAccessToken);
  return { session, clearSession: () => session.clear() };
}

// packages/sdkwork-music-mp-shell/src/index.ts
var MUSIC_MP_TAB_BAR = [
  { pagePath: "pages/home/index", textKey: "music.tab.home", iconPath: "assets/tab/home.png", selectedIconPath: "assets/tab/home-filled.png", kind: "home" },
  { pagePath: "pages/search/index", textKey: "music.tab.search", iconPath: "assets/tab/search.png", selectedIconPath: "assets/tab/search-filled.png", kind: "search" },
  { pagePath: "pages/create/index", textKey: "music.tab.create", iconPath: "assets/tab/create.png", selectedIconPath: "assets/tab/create-filled.png", kind: "create" },
  { pagePath: "pages/library/index", textKey: "music.tab.library", iconPath: "assets/tab/library.png", selectedIconPath: "assets/tab/library-filled.png", kind: "library" },
  { pagePath: "pages/profile/index", textKey: "music.tab.profile", iconPath: "assets/tab/profile.png", selectedIconPath: "assets/tab/profile-filled.png", kind: "profile" }
];
var MUSIC_MP_IMPLEMENTED_ROUTE_IDS = [
  "app.music.home.home",
  "app.music.search.search",
  "app.music.create.create",
  "app.music.library.library",
  "app.music.profile.profile",
  "app.music.player.track",
  "app.music.library.playlist",
  "app.music.discover.chart",
  "app.music.discover.artist",
  "app.music.create.generation",
  "app.music.profile.notifications"
];
function composeMusicMpAppJson(routes = [], implemented = MUSIC_MP_IMPLEMENTED_ROUTE_IDS) {
  const shipped = new Set(implemented);
  const pages = [];
  const subs = /* @__PURE__ */ new Map();
  for (const route of routes) {
    if (!shipped.has(route.id)) continue;
    const placement = route.miniProgram;
    if (!placement.subpackage) {
      pages.push(placement.pagePath);
      continue;
    }
    const bucket = subs.get(placement.subpackage) ?? [];
    bucket.push(placement.pagePath);
    subs.set(placement.subpackage, bucket);
  }
  return { pages, subPackages: [...subs.entries()].map(([root, ps]) => ({ root, pages: ps })) };
}

// src/bootstrap/runtimeBundle.ts
function composeMusicMpAppJsonProjection() {
  return composeMusicMpAppJson(MUSIC_MP_ROUTE_CONTRIBUTIONS, MUSIC_MP_IMPLEMENTED_ROUTE_IDS);
}
var composeMusicMpAppJson2 = composeMusicMpAppJsonProjection;
var cached;
function createMusicMpRuntime() {
  if (cached) return cached;
  const language = globalThis.wx?.getSystemInfoSync?.().language;
  const locale = resolveMusicMpLocale(language);
  const { session, clearSession } = createMusicMpSessionRuntime();
  const api = createMusicApiPort(session);
  const host = createWeixinHostAdapters();
  const runtime = {
    api,
    session,
    clearSession,
    host,
    locale,
    stopPullDownRefresh: () => host.stopPullDownRefresh(),
    async loadPageData(pageKind, params = {}, form) {
      switch (pageKind) {
        case "home":
          return loadHomePageData(api);
        case "search":
          return loadSearchPageData(api, params.q ?? "");
        case "discover":
          return loadSearchPageData(api, params.q ?? "");
        case "chart":
          return loadChartPageData(api, params.chartId);
        case "artist":
          return loadArtistPageData(api, params.artistId);
        case "create":
          return loadCreatePageOptions(api);
        case "generation":
          return loadGenerationPageData(api, params.generationId);
        case "library":
          return loadLibraryPageData(api);
        case "playlist":
          return loadPlaylistPageData(api, params.playlistId);
        case "profile":
          return loadProfilePageData(api);
        case "notifications":
          return loadNotificationsPageData(api);
        case "track":
          return loadTrackPageData(api, params.trackId);
        default:
          return loadHomePageData(api);
      }
    }
  };
  cached = runtime;
  return runtime;
}
function getMusicMpRuntime() {
  return createMusicMpRuntime();
}
async function loadHomePageData2() {
  return loadHomePageData(createMusicMpRuntime().api);
}
async function loadSearchPageData2(q = "") {
  return loadSearchPageData(createMusicMpRuntime().api, q);
}
async function loadDiscoverPageData(q = "") {
  return loadSearchPageData(createMusicMpRuntime().api, q);
}
async function loadChartPageData2(chartId) {
  return loadChartPageData(createMusicMpRuntime().api, chartId);
}
async function loadArtistPageData2(artistId) {
  return loadArtistPageData(createMusicMpRuntime().api, artistId);
}
async function loadCreatePageOptions2() {
  return loadCreatePageOptions(createMusicMpRuntime().api);
}
async function submitGeneration2(form) {
  return submitGeneration(createMusicMpRuntime().api, form);
}
async function loadGenerationPageData2(generationId) {
  return loadGenerationPageData(createMusicMpRuntime().api, generationId);
}
async function loadLibraryPageData2() {
  return loadLibraryPageData(createMusicMpRuntime().api);
}
async function loadPlaylistPageData2(playlistId) {
  return loadPlaylistPageData(createMusicMpRuntime().api, playlistId);
}
async function loadProfilePageData2() {
  return loadProfilePageData(createMusicMpRuntime().api);
}
async function loadNotificationsPageData2() {
  return loadNotificationsPageData(createMusicMpRuntime().api);
}
async function loadTrackPageData2(trackId) {
  return loadTrackPageData(createMusicMpRuntime().api, trackId);
}
async function postComment(resourceType, resourceId, body) {
  return createMusicMpRuntime().api.createComment(buildCommentPayload(resourceType, resourceId, body));
}
async function toggleLike(itemType, itemId) {
  return createMusicMpRuntime().api.createLibraryItem(itemType, itemId, buildLikePayload(itemType, itemId).source);
}
async function followPlaylist(playlistId) {
  return createMusicMpRuntime().api.followPlaylist(playlistId, buildFollowPayload("playlist", playlistId).source);
}
