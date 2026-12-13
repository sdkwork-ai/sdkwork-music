import { Link } from 'react-router-dom';
import type { MusicHomeShelf, MusicTrack } from '../../types/music';
import { TrackCard } from '../track/TrackCard';
import { PlaylistCard } from '../playlist/PlaylistCard';

export function ShelfItem({ shelf }: { shelf: MusicHomeShelf }) {
  const tracks: MusicTrack[] = shelf.items
    .filter((item) => item.itemType === 'track' && item.track)
    .map((item) => item.track as MusicTrack);

  return (
    <section className="shelf-item" aria-label={shelf.title}>
      <div className="shelf-header">
        <h2 className="shelf-title">{shelf.title}</h2>
        <span className="shelf-type">{shelf.shelfType.replace('_', ' ')}</span>
      </div>
      <div className="shelf-content">
        {shelf.items.map((item) => {
          if (item.itemType === 'track' && item.track) {
            return <TrackCard key={item.id} track={item.track} queue={tracks} />;
          }
          if (item.itemType === 'playlist' && item.playlist) {
            return <PlaylistCard key={item.id} playlist={item.playlist} />;
          }
          if (item.itemType === 'artist') {
            return (
              <Link key={item.id} to={`/artists/${item.itemId}`} className="shelf-link-card">
                <span className="shelf-link-glyph" aria-hidden="true">◇</span>
                <span>Artist</span>
              </Link>
            );
          }
          if (item.itemType === 'chart') {
            return (
              <Link key={item.id} to={`/charts/${item.itemId}`} className="shelf-link-card">
                <span className="shelf-link-glyph" aria-hidden="true">☰</span>
                <span>Chart</span>
              </Link>
            );
          }
          if (item.itemType === 'ai_generation_task') {
            return (
              <Link key={item.id} to={`/generations/${item.itemId}`} className="shelf-link-card">
                <span className="shelf-link-glyph" aria-hidden="true">✦</span>
                <span>AI Generation</span>
              </Link>
            );
          }
          if (item.itemType === 'album') {
            return (
              <Link key={item.id} to={`/search?q=${encodeURIComponent(item.itemId)}`} className="shelf-link-card">
                <span className="shelf-link-glyph" aria-hidden="true">◎</span>
                <span>Album</span>
              </Link>
            );
          }
          return null;
        })}
      </div>
    </section>
  );
}
