import type { MusicHomeShelf } from '../../types/music';
import { ShelfItem } from './ShelfItem';

export function ShelfList({ shelves }: { shelves: MusicHomeShelf[] }) {
  if (shelves.length === 0) {
    return <div className="empty-state">No recommendations available yet. Try Search or Create a song.</div>;
  }
  return (
    <div className="shelf-list">
      {shelves.map((shelf) => (
        <ShelfItem key={shelf.id} shelf={shelf} />
      ))}
    </div>
  );
}
