import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { MusicComment, MusicPlaylist, MusicTrack } from '../types/music';
import { mediaUrl, trackAudioUrl } from '../types/music';
import { musicService, findMockTrack } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { formatDuration } from '../components/track/TrackCard';

export function TrackDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const player = usePlayer();
  const [track, setTrack] = useState<MusicTrack | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<MusicComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [playlists, setPlaylists] = useState<MusicPlaylist[]>([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    void (async () => {
      const [found, commentData, playlistData] = await Promise.all([
        musicService.getTrackById(id),
        musicService.listComments('track', id),
        musicService.listPlaylists({}),
      ]);
      if (cancelled) return;
      setTrack(found ?? findMockTrack(id) ?? null);
      setComments(commentData);
      setPlaylists(playlistData);
      setSelectedPlaylist(playlistData[0]?.id ?? '');
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function like() {
    if (!track) return;
    await musicService.createLibraryItem({ itemType: 'track', itemId: track.id, source: 'favorite' });
    await musicService.createRecommendationFeedback({ itemType: 'track', itemId: track.id, feedbackType: 'like' });
    setNotice('Added to your library favorites.');
  }

  async function addToPlaylist() {
    if (!track || !selectedPlaylist) {
      setNotice('Choose a playlist first (create one from Library).');
      return;
    }
    await musicService.addTrackToPlaylist(selectedPlaylist, { trackId: track.id });
    setNotice('Added to playlist.');
  }

  async function download() {
    if (!track) return;
    const entitlements = await musicService.listDownloadEntitlements('active');
    const entitled = entitlements.some((e) => e.trackId === track.id);
    const url = trackAudioUrl(track);
    if (entitled && url) {
      setNotice('Download entitled — opening the audio file.');
      window.open(url, '_blank', 'noopener');
    } else if (entitled) {
      setNotice('Download entitled for this track. Streaming audio will be available in the app build.');
    } else {
      setNotice('No active download entitlement for this track. You can stream it now.');
    }
  }

  async function report() {
    if (!track) return;
    await musicService.createContentReport({ resourceType: 'track', resourceId: track.id, reasonCode: 'other', description: 'Reported from track page' });
    setNotice('Thanks — our moderation team will review this track.');
  }

  async function postComment(event: FormEvent) {
    event.preventDefault();
    if (!track || !commentBody.trim()) return;
    const created = await musicService.createComment({ resourceType: 'track', resourceId: track.id, body: commentBody.trim() });
    setComments((prev) => [created, ...prev]);
    setCommentBody('');
  }

  function goCreate(mode: 'extend' | 'cover') {
    if (!track) return;
    const q = new URLSearchParams({
      mode,
      prompt: track.title,
      style: (track.tags ?? []).join(', '),
      referenceDriveUri: mediaUrl(track.audio) ?? track.id,
    });
    navigate(`/create?${q.toString()}`);
  }

  if (loading) return <div className="loading">Loading track…</div>;
  if (!track) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>Track not found.</p>
          <Link className="btn" to="/">Back home</Link>
        </div>
      </div>
    );
  }

  const isCurrent = player.currentTrack?.id === track.id;
  const cover = mediaUrl(track.audio);
  const progressPct = player.duration > 0 ? Math.min(100, (player.progress / player.duration) * 100) : 0;

  return (
    <div className="page track-detail-page">
      <section className="full-player" aria-label={`Player: ${track.title}`}>
        {cover ? (
          <img className="full-cover" src={cover} alt="" />
        ) : (
          <div className="full-cover placeholder" aria-hidden="true">♪</div>
        )}
        <h1>{track.title}</h1>
        <p className="muted">
          {track.artistId ? (
            <Link to={`/artists/${track.artistId}`}>{track.artistName ?? 'Unknown Artist'}</Link>
          ) : (
            track.artistName ?? 'Unknown Artist'
          )}
          {track.albumTitle ? ` · ${track.albumTitle}` : ''}
        </p>

        <div className="seek-row">
          <span>{formatDuration(isCurrent ? player.progress : 0)}</span>
          <input
            type="range"
            min={0}
            max={track.durationSeconds || 0}
            value={isCurrent ? player.progress : 0}
            onChange={(e) => {
              if (!isCurrent) player.playTrack(track);
              player.seekTo(Number(e.target.value));
            }}
            aria-label="Seek"
            style={{ ['--seek-pct' as string]: `${progressPct}%` }}
          />
          <span>{formatDuration(track.durationSeconds)}</span>
        </div>

        <div className="transport">
          <button type="button" className={`icon-btn${player.shuffle ? ' on' : ''}`} onClick={player.toggleShuffle} aria-label="Shuffle" aria-pressed={player.shuffle}>⇄</button>
          <button type="button" className="icon-btn lg" onClick={player.prev} aria-label="Previous track">⏮</button>
          <button
            type="button"
            className="play-fab"
            aria-label={isCurrent && player.isPlaying ? 'Pause' : `Play ${track.title}`}
            onClick={() => (isCurrent ? player.togglePlay() : player.playTrack(track))}
          >
            {isCurrent && player.isPlaying ? '❚❚' : '▶'}
          </button>
          <button type="button" className="icon-btn lg" onClick={() => player.next()} aria-label="Next track">⏭</button>
          <button type="button" className={`icon-btn${player.repeatMode !== 'off' ? ' on' : ''}`} onClick={player.cycleRepeat} aria-label={`Repeat ${player.repeatMode}`} aria-pressed={player.repeatMode !== 'off'}>
            {player.repeatMode === 'one' ? '↻1' : '↻'}
          </button>
        </div>

        <label className="volume-row">
          <span aria-hidden="true">🔈</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={player.volume}
            onChange={(e) => player.setVolume(Number(e.target.value))}
            aria-label="Volume"
          />
        </label>
      </section>

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      <div className="action-grid">
        <button type="button" className="btn" onClick={() => void like()}>♥ Like</button>
        <button type="button" className="btn" onClick={() => void download()}>Download</button>
        <button type="button" className="btn" onClick={() => goCreate('extend')}>✦ Extend</button>
        <button type="button" className="btn" onClick={() => goCreate('cover')}>✦ Cover</button>
        <button type="button" className="btn danger" onClick={() => void report()}>Report</button>
      </div>

      <div className="add-playlist-row">
        <select value={selectedPlaylist} onChange={(e) => setSelectedPlaylist(e.target.value)} aria-label="Playlist">
          {playlists.length === 0 ? <option value="">No playlists yet</option> : playlists.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>
        <button type="button" className="btn primary" onClick={() => void addToPlaylist()}>＋ Playlist</button>
      </div>

      <section className="section" aria-label="About this track">
        <div className="section-head"><h2>About</h2></div>
        {track.tags && track.tags.length > 0 ? (
          <div className="chip-row">
            {track.tags.map((tag) => <span key={tag} className="chip static">{tag}</span>)}
          </div>
        ) : null}
        <p className="muted">
          {track.albumTitle ? `Album: ${track.albumTitle}` : 'Single release'}
          {track.publishedAt ? ` · ${new Date(track.publishedAt).toLocaleDateString()}` : ''}
          {' · '}{formatDuration(track.durationSeconds)}
        </p>
      </section>

      <section className="section" aria-label="Comments">
        <div className="section-head"><h2>Comments</h2></div>
        <form onSubmit={postComment} className="comment-form">
          <input
            type="text"
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Add a comment…"
            aria-label="Comment"
            maxLength={500}
          />
          <button type="submit" className="btn primary" disabled={!commentBody.trim()}>Post</button>
        </form>
        {comments.length === 0 ? (
          <p className="empty-state">No comments yet. Be the first to share your take.</p>
        ) : (
          <ul className="comment-list">
            {comments.map((comment) => (
              <li key={comment.id} className="comment-item">
                <p>{comment.body}</p>
                <small>
                  {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ''}
                  {comment.likeCount ? ` · ♥ ${comment.likeCount}` : ''}
                  {comment.moderationStatus === 'pending' ? ' · pending review' : ''}
                </small>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link className="btn block" to="/search">Discover more like this</Link>
    </div>
  );
}
