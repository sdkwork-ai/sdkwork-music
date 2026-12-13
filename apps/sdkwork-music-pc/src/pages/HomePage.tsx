import { useCallback, useEffect, useState } from 'react';
import type { MusicHomeShelf } from '../types/music';
import { musicService } from '../services/musicService';
import { ShelfList } from '../components/shelf/ShelfList';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';

export function HomePage() {
  const [shelves, setShelves] = useState<MusicHomeShelf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShelves = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await musicService.getHomeShelves();
      setShelves(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load shelves');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadShelves();
  }, [loadShelves]);

  if (loading) return <LoadingState label="Loading your shelves…" />;
  if (error) return <ErrorState message={error} onRetry={() => void loadShelves()} />;

  return (
    <div className="page home-page">
      <header className="page-header">
        <h1>Good evening</h1>
        <p className="page-subtitle">Made for you, new releases, charts and AI creations.</p>
      </header>
      {shelves.length === 0 ? <EmptyState message="No recommendations available yet." /> : <ShelfList shelves={shelves} />}
    </div>
  );
}
