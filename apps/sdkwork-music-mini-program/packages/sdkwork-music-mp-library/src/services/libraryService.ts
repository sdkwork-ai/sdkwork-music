import { formatDurationSeconds, type MusicApiPort } from "@sdkwork/music-mp-core";
export function buildLikePayload(itemType: string, itemId: string) { return { itemType, itemId, source: "like" }; }
export function buildFollowPayload(itemType: string, itemId: string) { return { itemType, itemId, source: "follow" }; }
export function buildCommentPayload(resourceType: string, resourceId: string, body: string) { return { resourceType, resourceId, body: body.trim() }; }
export async function loadLibraryPageData(api: MusicApiPort) {
  const [items, history, playlists, generations, entitlements] = await Promise.all([api.listLibraryItems(), api.listListeningHistory(), api.listPlaylists(), api.listGenerations(), api.listDownloadEntitlements()]);
  return {
    saved: items.map((i) => ({ id: i.id, title: i.itemId, subtitle: i.itemType })),
    history: history.map((h) => ({ id: h.trackId, title: h.trackTitle ?? h.track?.title ?? h.trackId, subtitle: `Played ${h.playCount ?? 0} times`, durationText: h.track ? formatDurationSeconds(h.track.durationSeconds) : "" })),
    playlists: playlists.map((p) => ({ id: p.id, title: p.title, subtitle: p.description ?? "" })),
    generations: generations.map((g) => ({ id: g.id, title: g.prompt ?? "Generation", subtitle: g.status ?? "" })),
    entitlements: entitlements.map((e) => ({ id: e.id, title: e.track?.title ?? e.trackId ?? e.id, subtitle: `${e.quality ?? ""} · ${e.status ?? ""}` })),
  };
}
export async function loadPlaylistPageData(api: MusicApiPort, playlistId?: string) {
  const playlist = await api.getPlaylist(playlistId ?? (await api.listPlaylists())[0]?.id ?? "");
  const tracks = await api.getPlaylistTracks(playlist.id);
  return { playlist: { id: playlist.id, title: playlist.title, description: playlist.description ?? "" }, tracks: tracks.map((t) => ({ id: t.id, title: t.title, subtitle: t.artistName ?? "", durationText: formatDurationSeconds(t.durationSeconds) })) };
}
export async function loadProfilePageData(api: MusicApiPort) {
  const [entitlements, notifications] = await Promise.all([api.listDownloadEntitlements(), api.listNotifications()]);
  return { entitlements: entitlements.map((e) => ({ id: e.id, title: e.track?.title ?? e.id, subtitle: e.status ?? "" })), unreadCount: notifications.filter((n) => n.status !== "read").length, demoMode: true };
}
export async function loadNotificationsPageData(api: MusicApiPort) {
  const notifications = await api.listNotifications();
  return { notifications: notifications.map((n) => ({ id: n.id, title: n.title, subtitle: n.body ?? "", status: n.status ?? "", taskId: n.taskId ?? "" })) };
}
