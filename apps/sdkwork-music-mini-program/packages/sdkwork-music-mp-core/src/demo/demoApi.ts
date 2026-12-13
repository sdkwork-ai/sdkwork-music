import type { MusicApiPort } from "../services/musicApiPort";
import { DEMO_ARTISTS, DEMO_CHART, DEMO_CHART_ENTRIES, DEMO_COMMENTS, DEMO_ENTITLEMENTS, DEMO_GENERATIONS, DEMO_HISTORY, DEMO_LIBRARY, DEMO_NOTIFICATIONS, DEMO_PLAYLISTS, DEMO_SHELVES, DEMO_TRACKS, demoSearchResults, demoSuggestions } from "./data";
import type { MusicAiGenerationTask } from "../types/index";

/** Demo fallback port: same ids/titles as the web mock so DevTools preview works without a backend. */
export function createDemoMusicApiPort(): MusicApiPort {
  const library = [...DEMO_LIBRARY];
  const generations = [...DEMO_GENERATIONS];
  return {
    async getHomeShelves() { return DEMO_SHELVES; },
    async search(q) { return demoSearchResults(q); },
    async getSearchSuggestions(q) { return demoSuggestions(q); },
    async listTracks() { return DEMO_TRACKS; },
    async getTrack(id) { return DEMO_TRACKS.find((t) => t.id === id) ?? DEMO_TRACKS[0] ?? { id, title: "Digital Dreams" }; },
    async listArtists() { return DEMO_ARTISTS; },
    async getArtist(id) { return DEMO_ARTISTS.find((a) => a.id === id) ?? DEMO_ARTISTS[0] ?? { id, name: "The SDK Workers" }; },
    async listPlaylists() { return DEMO_PLAYLISTS; },
    async getPlaylist(id) { return DEMO_PLAYLISTS.find((p) => p.id === id) ?? DEMO_PLAYLISTS[0] ?? { id, title: "Summer Vibes 2026" }; },
    async getPlaylistTracks(id) { const p = await this.getPlaylist(id); return (p.trackIds ?? []).map((tid) => DEMO_TRACKS.find((t) => t.id === tid)).filter((t): t is NonNullable<typeof t> => Boolean(t)); },
    async followPlaylist(id, source) { const item = { id: `lib-follow-${id}`, itemType: "playlist", itemId: id, source: source ?? "follow" }; library.push(item); return item; },
    async listCharts() { return [DEMO_CHART]; },
    async getChart() { return DEMO_CHART_ENTRIES; },
    async listLibraryItems() { return library; },
    async createLibraryItem(itemType, itemId, source) { const item = { id: `lib-${itemId}`, itemType, itemId, source: source ?? "like" }; library.push(item); return item; },
    async removeLibraryItem(itemId) { const i = library.findIndex((x) => x.itemId === itemId); if (i >= 0) library.splice(i, 1); },
    async listListeningHistory() { return DEMO_HISTORY; },
    async listDownloadEntitlements() { return DEMO_ENTITLEMENTS; },
    async listComments() { return DEMO_COMMENTS; },
    async createComment(input) { return { id: `comment-${Date.now()}`, ...input }; },
    async createContentReport() { return "report-demo-1"; },
    async listStylePresets() { return [{ id: "style-pop", slug: "pop", title: "Pop", styleTags: ["pop"] }, { id: "style-electronic", slug: "electronic", title: "Electronic", styleTags: ["electronic", "ambient"] }]; },
    async listProviderModels() { return [{ id: "model-1", providerCode: "sdkwork-music", modelName: "music-v1", displayName: "Music v1", minDurationSeconds: 10, maxDurationSeconds: 120 }]; },
    async listGenerations() { return generations; },
    async getGeneration(id) { return generations.find((g) => g.id === id) ?? generations[0] ?? ({ id, status: "succeeded" } as MusicAiGenerationTask); },
    async createGeneration(input) { const task: MusicAiGenerationTask = { id: `gen-demo-${generations.length + 1}`, prompt: input.prompt, lyricsPrompt: input.lyricsPrompt, styleTags: input.styleTags, generationMode: input.generationMode, providerModel: input.providerModel, status: "succeeded", requestedDurationSeconds: input.requestedDurationSeconds, variants: [{ id: `variant-${generations.length + 1}`, title: input.prompt || "Generated track", durationSeconds: input.requestedDurationSeconds ?? 30 }] }; generations.unshift(task); return task; },
    async listNotifications() { return DEMO_NOTIFICATIONS; },
    async markNotificationRead() { return undefined; },
    async createPlaybackSession(input) { return { id: "session-demo-1", ...input }; },
    async createPlayEvent() { return "play-event-demo-1"; },
  };
}
