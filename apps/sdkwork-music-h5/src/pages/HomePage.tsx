import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { MusicChart, MusicHomeShelf } from '../types/music';
import { musicService } from '../services/musicService';
import { ShelfList } from '../components/shelf/ShelfList';

export function HomePage() {
  const [shelves, setShelves] = useState<MusicHomeShelf[]>([]);
  const [charts, setCharts] = useState<MusicChart[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [shelfData, chartData] = await Promise.all([
          musicService.getHomeShelves(),
          musicService.listCharts({ status: 'active' }),
        ]);
        if (cancelled) return;
        setShelves(shelfData);
        setCharts(chartData);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load shelves');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="loading">Loading your music…</div>;
  if (error) {
    return (
      <div className="error-state">
        <p>{error}</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="page home-page">
      <header className="page-header">
        <p className="eyebrow">SDKWork Music</p>
        <h1>Good evening</h1>
        <div className="quick-links">
          <Link className="chip" to="/search">Discover</Link>
          <Link className="chip" to="/create">✦ Create a song</Link>
          <Link className="chip" to="/library">Your Library</Link>
        </div>
      </header>

      {charts.length > 0 ? (
        <section className="section" aria-label="Charts">
          <div className="section-head">
            <h2>Charts</h2>
          </div>
          <div className="h-scroll">
            {charts.map((chart) => (
              <Link key={chart.id} to={`/charts/${chart.id}`} className="chart-chip-card">
                <span className="chart-chip-glyph" aria-hidden="true">☰</span>
                <span>{chart.title}</span>
                <small>{chart.chartType}</small>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <ShelfList shelves={shelves} />
    </div>
  );
}
