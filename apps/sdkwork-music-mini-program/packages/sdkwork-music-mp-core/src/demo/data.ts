import type { MusicAiGenerationNotification, MusicAiGenerationTask, MusicArtist, MusicChart, MusicChartEntry, MusicComment, MusicDownloadEntitlement, MusicHomeShelf, MusicListeningHistoryItem, MusicPlaylist, MusicSearchResult, MusicSearchSuggestion, MusicTrack, MusicUserLibraryItem } from "../types/index";

export const DEMO_TRACKS: MusicTrack[] = [
  { id: "track-1", artistId: "artist-1", artistName: "The SDK Workers", albumId: "album-1", albumTitle: "Digital Dreams", slug: "digital-dreams", title: "Digital Dreams", durationSeconds: 245, status: "published", tags: ["electronic", "ambient"] },
  { id: "track-2", artistId: "artist-2", artistName: "Code Beats", albumTitle: "Algorithm Rhythms", slug: "algorithm-rhythms", title: "Algorithm Rhythms", durationSeconds: 198, status: "published", tags: ["hip-hop", "tech"] },
  { id: "track-3", artistId: "artist-3", artistName: "Binary Band", albumTitle: "Pixel Perfect", slug: "pixel-perfect", title: "Pixel Perfect", durationSeconds: 312, status: "published", tags: ["rock", "digital"] },
  { id: "track-11", artistId: "ai-artist-1", artistName: "AI Composer", slug: "neural-symphony", title: "Neural Symphony", durationSeconds: 278, status: "published", tags: ["ai-generated", "classical"] },
  { id: "track-12", artistId: "ai-artist-2", artistName: "Deep Learning Beats", slug: "gradient-descent-groove", title: "Gradient Descent Groove", durationSeconds: 224, status: "published", tags: ["ai-generated", "dance"] },
  { id: "track-13", artistId: "artist-4", artistName: "Cloud Nine", albumTitle: "Sky High", slug: "cloud-walker", title: "Cloud Walker", durationSeconds: 195, status: "published", tags: ["pop"] },
];
export const DEMO_ARTISTS: MusicArtist[] = [
  { id: "artist-1", slug: "the-sdk-workers", name: "The SDK Workers", bio: "Compiling melodies since 2024." },
  { id: "ai-artist-1", slug: "ai-composer", name: "AI Composer", bio: "Neural harmony project." },
];
export const DEMO_PLAYLISTS: MusicPlaylist[] = [
  { id: "playlist-1", slug: "summer-vibes", title: "Summer Vibes 2026", description: "The hottest tracks for summer", trackIds: ["track-1", "track-11", "track-13"] },
  { id: "playlist-2", slug: "chill-coding", title: "Chill Coding Sessions", description: "Perfect background music for coding", trackIds: ["track-2", "track-3"] },
];
function shelf(id: string, slug: string, title: string, shelfType: string, items: MusicHomeShelf["items"]): MusicHomeShelf { return { id, slug, title, shelfType, items }; }
export const DEMO_SHELVES: MusicHomeShelf[] = [
  shelf("shelf-1", "personalized-for-you", "Made for You", "personalized", DEMO_TRACKS.slice(0, 3).map((t, i) => ({ id: `item-${i + 1}`, itemType: "track", itemId: t.id, position: i, track: t }))),
  shelf("shelf-2", "new-releases", "New Releases", "new_release", DEMO_PLAYLISTS.map((p, i) => ({ id: `item-p${i}`, itemType: "playlist", itemId: p.id, position: i, playlist: p }))),
  shelf("shelf-3", "ai-generated", "AI Generated Hits", "ai_generation", [DEMO_TRACKS[3], DEMO_TRACKS[4]].map((t, i) => ({ id: `item-ai${i}`, itemType: "track", itemId: t?.id ?? "", position: i, track: t }))),
];
export const DEMO_CHART: MusicChart = { id: "chart-top", slug: "top-100", title: "Top Charts", chartType: "top", status: "published" };
export const DEMO_CHART_ENTRIES: MusicChartEntry[] = DEMO_TRACKS.map((t, i) => ({ id: `entry-${i + 1}`, chartId: DEMO_CHART.id, trackId: t.id, track: t, rank: i + 1, score: String(1000 - i * 37) }));
export const DEMO_LIBRARY: MusicUserLibraryItem[] = [
  { id: "lib-1", itemType: "track", itemId: "track-1", source: "like" },
  { id: "lib-2", itemType: "artist", itemId: "artist-1", source: "follow" },
];
export const DEMO_HISTORY: MusicListeningHistoryItem[] = DEMO_TRACKS.slice(0, 3).map((t) => ({ trackId: t.id, trackTitle: t.title, playCount: 3, lastPlayedAt: "2026-12-01T00:00:00Z", track: t }));
export const DEMO_ENTITLEMENTS: MusicDownloadEntitlement[] = [{ id: "ent-1", trackId: "track-1", quality: "lossless", status: "active", track: DEMO_TRACKS[0] }];
export const DEMO_COMMENTS: MusicComment[] = [{ id: "comment-1", resourceType: "track", resourceId: "track-1", body: "Clean synth work.", likeCount: 4, createdAt: "2026-12-02T00:00:00Z" }];
export const DEMO_GENERATIONS: MusicAiGenerationTask[] = [{ id: "gen-demo-1", prompt: "Upbeat summer pop", generationMode: "simple", status: "succeeded", requestedDurationSeconds: 30, variants: [{ id: "variant-1", taskId: "gen-demo-1", title: "Upbeat summer pop (variant 1)", durationSeconds: 30 }] }];
export const DEMO_NOTIFICATIONS: MusicAiGenerationNotification[] = [{ id: "notif-1", taskId: "gen-demo-1", notificationType: "generation_succeeded", title: "Your generation is ready", body: "Upbeat summer pop finished.", status: "unread" }];
export function demoSearchResults(q: string): MusicSearchResult[] {
  const needle = q.trim().toLowerCase();
  const tracks = DEMO_TRACKS.filter((t) => !needle || t.title.toLowerCase().includes(needle) || (t.artistName ?? "").toLowerCase().includes(needle));
  return tracks.map((t) => ({ resourceType: "track", resourceId: t.id, title: t.title, subtitle: t.artistName, track: t }));
}
export function demoSuggestions(q: string): MusicSearchSuggestion[] {
  const base = q.trim() || "Digital Dreams";
  return [{ id: "sug-1", suggestionType: "query", displayText: base, queryText: base, weight: 1 }, { id: "sug-2", suggestionType: "query", displayText: `${base} playlist`, queryText: base, weight: 1 }];
}
