import { Link } from 'react-router-dom';
import type { MusicTrack } from '../../types/music';
import { usePlayer } from '../../providers/PlayerProvider';
import { audioUrl, formatDuration } from '../../utils/music';

interface TrackCardProps {
  track: MusicTrack;
  queue?: MusicTrack[];
}

export function TrackCard({ track, queue }: TrackCardProps) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const isCurrentTrack = currentTrack?.id === track.id;
  const cover = audioUrl(track.audio);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentTrack) {
      togglePlay();
    } else {
      playTrack(track, queue);
    }
  };

  return (
    <div
      className={`track-card ${isCurrentTrack ? 'track-card--active' : ''}`}
      onClick={handlePlayClick}
      role="button"
      tabIndex={0}
      aria-label={`Play ${track.title} by ${track.artistName ?? 'Unknown Artist'}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlayClick(e as unknown as React.MouseEvent);
        }
      }}
    >
      <div className="track-cover">
        {cover ? (
          <img src={cover} alt={track.title} />
        ) : (
          <div className="track-cover-placeholder">
            <span className="track-play-icon">{isCurrentTrack && isPlaying ? '⏸' : '▶'}</span>
          </div>
        )}
      </div>
      <div className="track-info">
        <Link
          to={`/tracks/${track.id}`}
          state={{ track }}
          className="track-title-link"
          onClick={(e) => e.stopPropagation()}
          aria-label={`View details for ${track.title}`}
        >
          <h3 className="track-title">{track.title}</h3>
        </Link>
        <p className="track-artist">{track.artistName || 'Unknown Artist'}</p>
        {track.albumTitle && <p className="track-album">{track.albumTitle}</p>}
      </div>
      <div className="track-meta">
        <span className="track-duration">{formatDuration(track.durationSeconds)}</span>
        <span className="track-status">{track.status}</span>
      </div>
    </div>
  );
}
