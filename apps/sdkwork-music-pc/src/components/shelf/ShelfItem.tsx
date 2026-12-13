import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { MusicHomeShelf, MusicTrack } from '../../types/music';
import { TrackCard } from '../track/TrackCard';
import { PlaylistCard } from '../playlist/PlaylistCard';
import { musicService } from '../../services/musicService';

interface ShelfItemProps {
  shelf: MusicHomeShelf;
}

export function ShelfItem({ shelf }: ShelfItemProps) {
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const shelfTracks: MusicTrack[] = shelf.items
    .map((item) => item.track)
    .filter((t): t is MusicTrack => Boolean(t));

  const sendFeedback = async (itemId: string, itemType: string, feedbackType: 'like' | 'hide') => {
    const validTypes = ['track', 'album', 'artist', 'playlist', 'chart', 'ai_generation_task'] as const;
    const type = validTypes.includes(itemType as (typeof validTypes)[number])
      ? (itemType as (typeof validTypes)[number])
      : 'track';
    await musicService.createRecommendationFeedback({ itemType: type, itemId, feedbackType });
    if (feedbackType === 'hide') {
      setHiddenIds((prev) => new Set(prev).add(itemId));
    }
  };

  return (
    <div className="shelf-item">
      <div className="shelf-header">
        <h2 className="shelf-title">{shelf.title}</h2>
        <span className="shelf-type">{shelf.shelfType}</span>
      </div>
      <div className="shelf-content">
        {shelf.items
          .filter((item) => !hiddenIds.has(item.itemId))
          .map((item) => (
            <div key={item.id} className="shelf-item-card">
              {item.itemType === 'track' && item.track && <TrackCard track={item.track} queue={shelfTracks} />}
              {item.itemType === 'playlist' && item.playlist && <PlaylistCard playlist={item.playlist} />}
              {item.itemType === 'album' && (
                <Link to={`/albums/${item.itemId}`} className="entity-card" aria-label={`Open album ${item.itemId}`}>
                  <div className="entity-cover">💿</div>
                  <h3 className="entity-title">Album</h3>
                  <p className="entity-sub">{item.itemId}</p>
                </Link>
              )}
              {item.itemType === 'artist' && (
                <Link to={`/artists/${item.itemId}`} className="entity-card" aria-label={`Open artist ${item.itemId}`}>
                  <div className="entity-cover">🎤</div>
                  <h3 className="entity-title">Artist</h3>
                  <p className="entity-sub">{item.itemId}</p>
                </Link>
              )}
              {item.itemType === 'chart' && (
                <Link to={`/charts/${item.itemId}`} className="entity-card" aria-label={`Open chart ${item.itemId}`}>
                  <div className="entity-cover">📈</div>
                  <h3 className="entity-title">Chart</h3>
                  <p className="entity-sub">{item.itemId}</p>
                </Link>
              )}
              {item.itemType === 'ai_generation_task' && (
                <Link to={`/generations/${item.itemId}`} className="entity-card" aria-label={`Open AI generation ${item.itemId}`}>
                  <div className="entity-cover">✨</div>
                  <h3 className="entity-title">AI Creation</h3>
                  <p className="entity-sub">{item.itemId}</p>
                </Link>
              )}
              <div className="shelf-feedback">
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  aria-label={`Like recommendation ${item.itemId}`}
                  onClick={() => void sendFeedback(item.itemId, item.itemType, 'like')}
                >
                  ♥ Like
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  aria-label={`Hide recommendation ${item.itemId}`}
                  onClick={() => void sendFeedback(item.itemId, item.itemType, 'hide')}
                >
                  Hide
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
