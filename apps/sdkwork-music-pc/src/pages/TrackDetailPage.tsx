import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { MusicComment, MusicDownloadEntitlement, MusicPlaylist, MusicTrack } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';
import { formatDate, formatDuration, trackAudioUrl } from '../utils/music';

interface TrackLocationState {
  track?: MusicTrack;
}

export function TrackDetailPage() {
  const { trackId } = useParams<{ trackId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const stateTrack = (location.state as TrackLocationState | null)?.track;
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  const [track, setTrack] = useState<MusicTrack | undefined>(stateTrack);
  const [comments, setComments] = useState<MusicComment[]>([]);
  const [entitlements, setEntitlements] = useState<MusicDownloadEntitlement[]>([]);
  const [playlists, setPlaylists] = useState<MusicPlaylist[]>([]);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState('');
  const [commentText, setCommentText] = useState('');
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('other');

  const load = useCallback(async () => {
    if (!trackId) return;
    try {
      setLoading(true);
      setError(null);
      const [foundTrack, commentList, entitlementList, playlistList] = await Promise.all([
        stateTrack ?? musicService.findTrackById(trackId),
        musicService.listComments('track', trackId),
        musicService.listDownloadEntitlements(),
        musicService.listPlaylists(),
      ]);
      setTrack(foundTrack);
      setComments(commentList);
      setEntitlements(entitlementList);
      setPlaylists(playlistList);
      if (playlistList[0]) setSelectedPlaylistId((prev) => prev || playlistList[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load track');
    } finally {
      setLoading(false);
    }
  }, [trackId, stateTrack]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading track…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!track) {
    return (
      <div className="page">
        <EmptyState message="Track not found." />
      </div>
    );
  }

  const audioAssetId = track.audioAssetId ?? track.id;
  const activeEntitlement = entitlements.find(
    (e) => e.status === 'active' && (e.trackId === track.id || e.audioAssetId === audioAssetId),
  );
  const anyEntitlement = entitlements.find((e) => e.trackId === track.id || e.audioAssetId === audioAssetId);
  const uri = trackAudioUrl(track);
  const isCurrent = currentTrack?.id === track.id;

  const handleLike = async () => {
    await musicService.createRecommendationFeedback({ itemType: 'track', itemId: track.id, feedbackType: 'like' });
    await musicService.createLibraryItem({ itemType: 'track', itemId: track.id, source: 'favorite' });
    setMessage('Liked and saved to your library.');
  };

  const handleFeedback = async (feedbackType: 'skip' | 'hide') => {
    await musicService.createRecommendationFeedback({ itemType: 'track', itemId: track.id, feedbackType });
    setMessage(feedbackType === 'hide' ? 'Hidden from recommendations.' : 'Skipped in recommendations.');
  };

  const handleAddToPlaylist = async () => {
    if (!selectedPlaylistId) {
      setMessage('Choose a playlist first.');
      return;
    }
    await musicService.addTrackToPlaylist(selectedPlaylistId, track.id);
    const target = playlists.find((p) => p.id === selectedPlaylistId);
    setMessage(`Added to ${target?.title ?? 'playlist'}.`);
  };

  const navigateToCreate = (mode: 'extend' | 'cover') => {
    const params = new URLSearchParams();
    params.set('mode', mode);
    if (uri) params.set('referenceDriveUri', uri);
    params.set('referenceTitle', track.title);
    params.set('prompt', track.title);
    if (track.tags?.length) params.set('style', track.tags.join(','));
    navigate(`/create?${params.toString()}`);
  };

  const handleDownload = () => {
    if (activeEntitlement && uri) {
      window.open(uri, '_blank', 'noopener,noreferrer');
    } else if (activeEntitlement) {
      setMessage('Download entitlement is active, but this demo track has no audio URL yet.');
    } else {
      setMessage('No active download entitlement for this track.');
    }
  };

  const handleReport = async () => {
    await musicService.createContentReport({
      resourceType: 'track',
      resourceId: track.id,
      reasonCode: reportReason,
      description: `Reported from PC web track page`,
    });
    setMessage('Thanks — this track was reported for review.');
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || posting) return;
    try {
      setPosting(true);
      const created = await musicService.createComment({
        resourceType: 'track',
        resourceId: track.id,
        body: commentText.trim(),
      });
      setComments((prev) => [created, ...prev]);
      setCommentText('');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="page">
      <header className="page-header detail-hero">
        <div className="entity-cover entity-cover-large">♪</div>
        <div>
          <p className="breadcrumb">Track</p>
          <h1>{track.title}</h1>
          <p className="page-subtitle">
            {track.artistId ? (
              <Link to={`/artists/${track.artistId}`} aria-label={`Open artist ${track.artistName ?? track.artistId}`}>
                {track.artistName ?? track.artistId}
              </Link>
            ) : (
              (track.artistName ?? 'Unknown Artist')
            )}
            {track.albumTitle && track.albumId ? (
              <>
                {' · '}
                <Link to={`/albums/${track.albumId}`} aria-label={`Open album ${track.albumTitle}`}>
                  {track.albumTitle}
                </Link>
              </>
            ) : track.albumTitle ? (
              ` · ${track.albumTitle}`
            ) : null}
          </p>
          <p className="entity-sub">
            {formatDuration(track.durationSeconds)} · {track.status}
            {track.publishedAt ? ` · ${formatDate(track.publishedAt)}` : ''}
          </p>
          {track.tags && track.tags.length > 0 && <p className="tag-row">{track.tags.join(' · ')}</p>}
          <div className="action-row">
            <button
              type="button"
              className="btn btn-primary"
              aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
              onClick={() => (isCurrent ? togglePlay() : playTrack(track, [track]))}
            >
              {isCurrent && isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button type="button" className="btn btn-ghost" aria-label={`Like ${track.title}`} onClick={() => void handleLike()}>
              ♥ Like
            </button>
            <button type="button" className="btn btn-ghost" aria-label={`Extend ${track.title}`} onClick={() => navigateToCreate('extend')}>
              Extend
            </button>
            <button type="button" className="btn btn-ghost" aria-label={`Cover ${track.title}`} onClick={() => navigateToCreate('cover')}>
              Cover
            </button>
            <button type="button" className="btn btn-ghost" aria-label={`Download ${track.title}`} onClick={handleDownload}>
              ⬇ Download
            </button>
          </div>
          <p className="field-hint">
            Download entitlement:{' '}
            {activeEntitlement
              ? `active (${activeEntitlement.quality})`
              : anyEntitlement
                ? anyEntitlement.status
                : 'none'}
          </p>
          {message && (
            <p className="banner-inline" role="status">
              {message}
            </p>
          )}
        </div>
      </header>

      <section className="detail-panel" aria-label="Add to playlist">
        <h2 className="section-title">Add to playlist</h2>
        <div className="action-row">
          <label htmlFor="track-playlist-picker" className="sr-only">
            Choose playlist
          </label>
          <select
            id="track-playlist-picker"
            value={selectedPlaylistId}
            onChange={(e) => setSelectedPlaylistId(e.target.value)}
            className="select-input"
          >
            {playlists.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-primary" aria-label="Add track to selected playlist" onClick={() => void handleAddToPlaylist()}>
            Add to playlist
          </button>
        </div>
      </section>

      <section className="detail-panel" aria-label="Recommendation feedback">
        <h2 className="section-title">Recommendations</h2>
        <div className="action-row">
          <button type="button" className="btn btn-ghost" aria-label="Skip this track in recommendations" onClick={() => void handleFeedback('skip')}>
            Skip
          </button>
          <button type="button" className="btn btn-ghost" aria-label="Hide this track from recommendations" onClick={() => void handleFeedback('hide')}>
            Hide
          </button>
        </div>
      </section>

      <section className="detail-panel" aria-label="Report content">
        <h2 className="section-title">Report</h2>
        <div className="action-row">
          <label htmlFor="report-reason" className="sr-only">
            Report reason
          </label>
          <select id="report-reason" value={reportReason} onChange={(e) => setReportReason(e.target.value)} className="select-input">
            <option value="other">Other</option>
            <option value="copyright">Copyright</option>
            <option value="inappropriate">Inappropriate content</option>
            <option value="spam">Spam</option>
          </select>
          <button type="button" className="btn btn-ghost" aria-label="Report this track" onClick={() => void handleReport()}>
            Report content
          </button>
        </div>
      </section>

      <section aria-label="Comments">
        <h2 className="section-title">Comments ({comments.length})</h2>
        <form onSubmit={(e) => void handlePostComment(e)} className="comment-form">
          <label htmlFor="comment-input" className="sr-only">
            Write a comment
          </label>
          <textarea
            id="comment-input"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Share your thoughts…"
            rows={3}
          />
          <button type="submit" className="btn btn-primary" disabled={posting || !commentText.trim()} aria-label="Post comment">
            {posting ? 'Posting…' : 'Post comment'}
          </button>
        </form>
        {comments.length === 0 ? (
          <EmptyState message="No comments yet. Be the first to share yours." />
        ) : (
          <ul className="list-stack list-unstyled">
            {comments.map((c) => (
              <li key={c.id} className="comment-card">
                <p>{c.body}</p>
                <p className="entity-sub">
                  {c.userId} · {formatDate(c.createdAt)} · ♥ {c.likeCount ?? 0}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
