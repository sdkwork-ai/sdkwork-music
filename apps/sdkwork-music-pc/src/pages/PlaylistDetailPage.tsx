import { useCallback, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import type { MusicPlaylist, MusicTrack } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { TrackCard } from '../components/track/TrackCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';

interface PlaylistLocationState {
  playlist?: MusicPlaylist;
}

export function PlaylistDetailPage() {
  const { playlistId } = useParams<{ playlistId: string }>();
  const location = useLocation();
  const statePlaylist = (location.state as PlaylistLocationState | null)?.playlist;
  const { playTrack } = usePlayer();

  const [playlist, setPlaylist] = useState<MusicPlaylist | undefined>(statePlaylist);
  const [resolvedTracks, setResolvedTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [following, setFollowing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!playlistId) return;
    try {
      setLoading(true);
      setError(null);
      const [found, allTracks] = await Promise.all([
        musicService.findPlaylistById(playlistId),
        musicService.listTracks(),
      ]);
      const effective = found ?? statePlaylist;
      setPlaylist(effective);
      const byId = new Map(allTracks.map((t) => [t.id, t]));
      const resolved = (effective?.trackIds ?? []).flatMap((id) => {
        const t = byId.get(id);
        return t ? [t] : [];
      });
      setResolvedTracks(resolved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load playlist');
    } finally {
      setLoading(false);
    }
  }, [playlistId, statePlaylist]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleFollow = async () => {
    if (!playlist) return;
    if (following) {
      await musicService.unfollowPlaylist(playlist.id);
      setFollowing(false);
      setMessage('Unfollowed playlist.');
    } else {
      await musicService.followPlaylist(playlist.id);
      setFollowing(true);
      setMessage('Following playlist — find it in Your Library.');
    }
  };

  const removeTrack = async (track: MusicTrack) => {
    if (!playlist) return;
    await musicService.removeTrackFromPlaylist(playlist.id, track.id);
    setPlaylist((prev) => (prev ? { ...prev, trackIds: prev.trackIds.filter((id) => id !== track.id) } : prev));
    setResolvedTracks((prev) => prev.filter((t) => t.id !== track.id));
    setMessage(`Removed ${track.title} from playlist.`);
  };

  if (loading) return <LoadingState label="Loading playlist…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const unresolvedIds = (playlist?.trackIds ?? []).filter((id) => !resolvedTracks.some((t) => t.id === id));

  return (
    <div className="page">
      <header className="page-header detail-hero">
        <div className="entity-cover entity-cover-large">♫</div>
        <div>
          <p className="breadcrumb">Playlist</p>
          <h1>{playlist?.title ?? 'Playlist'}</h1>
          {playlist?.description && <p className="page-subtitle">{playlist.description}</p>}
          <p className="entity-sub">{playlist?.trackIds?.length ?? 0} tracks</p>
          <div className="action-row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={resolvedTracks.length === 0}
              aria-label="Play all tracks in playlist"
              onClick={() => {
                if (resolvedTracks[0]) playTrack(resolvedTracks[0], resolvedTracks);
              }}
            >
              ▶ Play all
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              aria-label={following ? 'Unfollow playlist' : 'Follow playlist'}
              aria-pressed={following}
              onClick={() => void toggleFollow()}
            >
              {following ? '♥ Following' : '♡ Follow'}
            </button>
          </div>
          {message && (
            <p className="banner-inline" role="status">
              {message}
            </p>
          )}
        </div>
      </header>

      {resolvedTracks.length === 0 && unresolvedIds.length === 0 ? (
        <EmptyState message="This playlist has no tracks yet." />
      ) : (
        <div className="list-stack">
          {resolvedTracks.map((track) => (
            <div key={track.id} className="playlist-track-row">
              <TrackCard track={track} queue={resolvedTracks} />
              <button
                type="button"
                className="btn btn-ghost"
                aria-label={`Remove ${track.title} from playlist`}
                onClick={() => void removeTrack(track)}
              >
                Remove
              </button>
            </div>
          ))}
          {unresolvedIds.map((id) => (
            <div key={id} className="row-card row-card-static">
              <div>
                <h3>{id}</h3>
                <p className="entity-sub">Track details unavailable</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
