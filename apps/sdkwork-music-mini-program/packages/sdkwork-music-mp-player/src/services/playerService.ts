import { formatDurationSeconds, type MusicApiPort } from "@sdkwork/music-mp-core";
export function buildQueue(trackIds: readonly string[], currentTrackId: string): string[] {
  const rest = trackIds.filter((id) => id !== currentTrackId);
  return [currentTrackId, ...rest];
}
export function buildPlayEventPayload(trackId: string, playedSeconds = 0, durationSeconds?: number) { return { trackId, playedSeconds, durationSeconds, source: "mini-program" }; }
export function buildPlaybackSessionCommand(deviceId: string, trackId: string, queue: readonly string[]) { return { deviceId, currentTrackId: trackId, queue: buildQueue(queue, trackId), playbackState: "playing" }; }
export async function loadTrackPageData(api: MusicApiPort, trackId?: string) {
  const track = await api.getTrack(trackId ?? (await api.listTracks())[0]?.id ?? "");
  const comments = await api.listComments("track", track.id);
  return {
    track: { id: track.id, title: track.title, artistName: track.artistName ?? "", albumTitle: track.albumTitle ?? "", durationText: formatDurationSeconds(track.durationSeconds), tags: track.tags ?? [] },
    comments: comments.map((c) => ({ id: c.id, body: c.body, subtitle: `Likes ${c.likeCount ?? 0}` })),
  };
}
