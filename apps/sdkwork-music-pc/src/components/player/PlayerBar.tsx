import { Link } from 'react-router-dom';
import { usePlayer } from '../../providers/PlayerProvider';
import { formatDuration } from '../../utils/music';
import { musicService } from '../../services/musicService';

export function PlayerBar() {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    shuffle,
    repeatMode,
    togglePlay,
    next,
    previous,
    seekTo,
    setVolume,
    toggleShuffle,
    cycleRepeat,
  } = usePlayer();

  if (!currentTrack) {
    return null;
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    if (width > 0 && duration > 0) {
      seekTo((clickX / width) * duration);
    }
  };

  const repeatLabel = repeatMode === 'one' ? '1' : repeatMode === 'all' ? 'All' : 'Off';

  return (
    <div className="player-bar" aria-label="Music player">
      <div className="player-track-info">
        <div className="player-track-cover">
          <span>♪</span>
        </div>
        <div className="player-track-details">
          <Link
            to={`/tracks/${currentTrack.id}`}
            state={{ track: currentTrack }}
            className="player-track-title-link"
            aria-label={`Open track ${currentTrack.title}`}
          >
            <h4 className="player-track-title">{currentTrack.title}</h4>
          </Link>
          <p className="player-track-artist">{currentTrack.artistName || 'Unknown Artist'}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-small"
          aria-label={`Like ${currentTrack.title}`}
          onClick={() => {
            void musicService.createRecommendationFeedback({
              itemType: 'track',
              itemId: currentTrack.id,
              feedbackType: 'like',
            });
            void musicService.createLibraryItem({
              itemType: 'track',
              itemId: currentTrack.id,
              source: 'favorite',
            });
          }}
        >
          ♥
        </button>
      </div>

      <div className="player-controls">
        <button
          type="button"
          className={`player-button-secondary ${shuffle ? 'player-button-active' : ''}`}
          onClick={toggleShuffle}
          aria-label="Toggle shuffle"
          aria-pressed={shuffle}
        >
          🔀
        </button>
        <button type="button" className="player-button-secondary" onClick={previous} aria-label="Previous track">
          ⏮
        </button>
        <button
          type="button"
          className="player-button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button type="button" className="player-button-secondary" onClick={next} aria-label="Next track">
          ⏭
        </button>
        <button
          type="button"
          className={`player-button-secondary ${repeatMode !== 'off' ? 'player-button-active' : ''}`}
          onClick={cycleRepeat}
          aria-label={`Repeat ${repeatLabel}`}
        >
          🔁{repeatMode === 'one' ? '1' : ''}
        </button>
      </div>

      <div className="player-progress">
        <span className="player-time">{formatDuration(progress)}</span>
        <div
          className="player-progress-bar"
          onClick={handleProgressClick}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.floor(duration)}
          aria-valuenow={Math.floor(progress)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') seekTo(progress + 5);
            if (e.key === 'ArrowLeft') seekTo(progress - 5);
          }}
        >
          <div
            className="player-progress-fill"
            style={{ width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }}
          />
        </div>
        <span className="player-time">{formatDuration(duration)}</span>
      </div>

      <div className="player-volume">
        <label htmlFor="player-volume-slider" className="volume-label">
          🔊
        </label>
        <input
          id="player-volume-slider"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
        />
      </div>
    </div>
  );
}
