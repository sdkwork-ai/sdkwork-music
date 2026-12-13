import { Link } from 'react-router-dom';
import type { MusicTrack } from '../../types/music';
import { mediaUrl } from '../../types/music';
import { usePlayer } from '../../providers/PlayerProvider';

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;
  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
}

interface TrackCardProps {
  track: MusicTrack;
  queue?: MusicTrack[];
}

export function TrackCard({ track, queue }: TrackCardProps) {
  const player = usePlayer();
  const cover = mediaUrl(track.audio);
  const isCurrent = player.currentTrack?.id === track.id;

  return (
    <div className={`track-card${isCurrent ? ' is-current' : ''}`}>
      <Link to={`/tracks/${track.id}`} className="track-cover" aria-label={`Open ${track.title}`}>
        {cover ? (
          <img src={cover} alt="" />
        ) : (
          <span className="track-cover-placeholder" aria-hidden="true">♪</span>
        )}
      </Link>
      <div className="track-info">
        <Link to={`/tracks/${track.id}`} className="track-title-link">
          <h3 className="track-title">{track.title}</h3>
        </Link>
        <p className="track-artist">{track.artistName ?? 'Unknown Artist'}</p>
        {track.albumTitle ? <p className="track-album">{track.albumTitle}</p> : null}
      </div>
      <div className="track-actions">
        <span className="track-duration">{formatDuration(track.durationSeconds)}</span>
        <button
          type="button"
          className="icon-btn"
          aria-label={isCurrent && player.isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          onClick={() =>
            isCurrent ? player.togglePlay() : player.playTrack(track, queue)
          }
        >
          {isCurrent && player.isPlaying ? '❚❚' : '▶'}
        </button>
      </div>
    </div>
  );
}
