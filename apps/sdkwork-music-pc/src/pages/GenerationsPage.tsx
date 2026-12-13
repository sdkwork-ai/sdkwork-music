import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { MusicAiGenerationTask } from '../types/music';
import { musicService } from '../services/musicService';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';
import { formatDate } from '../utils/music';

export function GenerationsPage() {
  const [generations, setGenerations] = useState<MusicAiGenerationTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setGenerations(await musicService.listGenerations());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load creations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading your creations…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div className="page">
      <header className="page-header">
        <h1>My Creations</h1>
        <p className="page-subtitle">Songs you generated with AI.</p>
        <Link to="/create" className="btn btn-primary" aria-label="Create a new song">
          + New creation
        </Link>
      </header>
      {generations.length === 0 ? (
        <EmptyState message="No creations yet. Head to Create to make your first song." />
      ) : (
        <div className="list-stack">
          {generations.map((g) => (
            <Link
              key={g.id}
              to={`/generations/${g.id}`}
              state={{ generation: g }}
              className="row-card"
              aria-label={`Open creation ${g.prompt}`}
            >
              <div>
                <h3>{g.prompt}</h3>
                <p className="entity-sub">
                  {g.providerCode} · {g.providerModel} · {formatDate(g.createdAt)}
                </p>
                {g.styleTags.length > 0 && <p className="tag-row">{g.styleTags.join(' · ')}</p>}
              </div>
              <span className="status-chip">{g.status}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
