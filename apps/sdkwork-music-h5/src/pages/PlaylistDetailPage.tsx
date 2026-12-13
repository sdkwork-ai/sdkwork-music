import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { MusicPlaylist, MusicTrack } from '../types/music';
import { mediaUrl } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { formatDuration } from '../components/track/TrackCard';

export function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const player = usePlayer();
  const [playlist, setPlaylist] = useState<MusicPlaylist | null>(null);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    const [found, library] = await Promise.all([
      musicService.getPlaylistById(id),
      musicService.listLibraryItems('playlist'),
    ]);
    if (!found) {
      setLoading(false);
      return;
    }
    setPlaylist(found);
    setFollowing(library.some((item) => item.itemId === found.id));
    const all = await musicService.listTracks({});
    const byId = new Map(all.map((t) => [t.id, t]));
    setTracks(found.trackIds.map((tid) => byId.get(tid)).filter((t): t is MusicTrack => Boolean(t)));
    setLoading(false);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function toggleFollow() {
    if (!playlist) return;
    if (following) {
      await musicService.unfollowPlaylist(playlist.id);
      setFollowing(false);
      setNotice('Unfollowed playlist.');
    } else {
      await musicService.followPlaylist(playlist.id, { source: 'playlist_page' });
      setFollowing(true);
      setNotice('Following playlist — find it in your Library.');
    }
  }

  async function removeTrack(trackId: string) {
    if (!playlist) return;
    await musicService.removeTrackFromPlaylist(playlist.id, trackId);
    setTracks((prev) => prev.filter((t) => t.id !== trackId));
    setNotice('Removed from playlist.');
  }

  if (loading) return <div className="loading">Loading playlist…</div>;
  if (!playlist) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>Playlist not found.</p>
          <Link className="btn" to="/library">Open Library</Link>
        </div>
      </div>
    );
  }

  const cover = mediaUrl(playlist.cover);

  return (
    <div className="page playlist-page">
      <header className="detail-hero">
        {cover ? <img className="hero-cover" src={cover} alt="" /> : <div className="hero-cover placeholder" aria-hidden="true">♫</div>}
        <div>
          <p className="eyebrow">Playlist</p>
          <h1>{playlist.title}</h1>
          {playlist.description ? <p className="muted">{playlist.description}</p> : null}
          <p className="muted">{tracks.length} songs</p>
        </div>
      </header>

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      <div className="action-grid">
        <button type="button" className="btn primary" onClick={() => player.playQueue(tracks, 0)} disabled={tracks.length === 0}>▶ Play all</button>
        <button type="button" className="btn" onClick={() => player.playQueue(tracks, 0)} disabled={tracks.length === 0} aria-label="Shuffle play all">⇄ Shuffle</button>
        <button type="button" className="btn" onClick={() => void toggleFollow()} aria-pressed={following}>
          {following ? '♥ Following' : '♡ Follow'}
        </button>
      </div>

      {tracks.length === 0 ? (
        <div className="empty-state">No songs yet. Add some from a track page.</div>
      ) : (
        <ol className="track-list">
          {tracks.map((t, i) => (
            <li key={t.id} className="track-row">
              <button type="button" className="icon-btn" aria-label={`Play ${t.title}`} onClick={() => player.playQueue(tracks, i)}>
                {player.currentTrack?.id === t.id && player.isPlaying ? '❚❚' : '▶'}
              </button>
              <Link to={`/tracks/${t.id}`} className="track-row-main">
                <span className="result-title">{t.title}</span>
                <span className="result-subtitle">{t.artistName}</span>
              </Link>
              <span className="track-duration">{formatDuration(t.durationSeconds)}</span>
              <button type="button" className="icon-btn" aria-label={`Remove ${t.title} from playlist`} onClick={() => void removeTrack(t.id)}>✕</button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
