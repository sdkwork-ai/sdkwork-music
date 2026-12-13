import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { MusicChart, MusicChartEntry } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { formatDuration } from '../components/track/TrackCard';

export function ChartDetailPage() {
  const { id } = useParams<{ id: string }>();
  const player = usePlayer();
  const [chart, setChart] = useState<MusicChart | null>(null);
  const [entries, setEntries] = useState<MusicChartEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    void (async () => {
      const [found, entryData] = await Promise.all([
        musicService.getChartById(id),
        musicService.listChartEntries(id),
      ]);
      if (cancelled) return;
      setChart(found);
      setEntries([...entryData].sort((a, b) => a.rank - b.rank));
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <div className="loading">Loading chart…</div>;
  if (!chart) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>Chart not found.</p>
          <Link className="btn" to="/search">Browse charts</Link>
        </div>
      </div>
    );
  }

  const tracks = entries.map((e) => e.track).filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="page chart-page">
      <header className="page-header">
        <p className="eyebrow">Chart · {chart.chartType}</p>
        <h1>{chart.title}</h1>
        <p className="muted">
          {chart.periodStart ? new Date(chart.periodStart).toLocaleDateString() : 'Updated daily'}
          {chart.periodEnd ? ` – ${new Date(chart.periodEnd).toLocaleDateString()}` : ''}
        </p>
        <button
          type="button"
          className="btn primary"
          disabled={tracks.length === 0}
          onClick={() => player.playQueue(tracks, 0)}
        >
          ▶ Play chart
        </button>
      </header>

      {entries.length === 0 ? (
        <div className="empty-state">No entries yet for this chart period.</div>
      ) : (
        <ol className="track-list chart-list">
          {entries.map((entry) => (
            <li key={entry.id} className="track-row">
              <span className="rank" aria-label={`Rank ${entry.rank}`}>{entry.rank}</span>
              {entry.track ? (
                <>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Play ${entry.track.title}`}
                    onClick={() => player.playQueue(tracks, tracks.findIndex((t) => t.id === entry.track?.id))}
                  >
                    {player.currentTrack?.id === entry.track.id && player.isPlaying ? '❚❚' : '▶'}
                  </button>
                  <Link to={`/tracks/${entry.track.id}`} className="track-row-main">
                    <span className="result-title">{entry.track.title}</span>
                    <span className="result-subtitle">{entry.track.artistName}</span>
                  </Link>
                  <span className="track-duration">{formatDuration(entry.track.durationSeconds)}</span>
                  {entry.previousRank !== undefined ? (
                    <span className={`rank-delta${entry.previousRank > entry.rank ? ' up' : entry.previousRank < entry.rank ? ' down' : ''}`}>
                      {entry.previousRank > entry.rank ? '▲' : entry.previousRank < entry.rank ? '▼' : '—'}
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="track-row-main"><span className="result-title">{entry.trackId}</span></span>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
