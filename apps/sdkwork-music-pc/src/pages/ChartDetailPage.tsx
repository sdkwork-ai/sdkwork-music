import { useCallback, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import type { MusicChart, MusicChartEntry, MusicTrack } from '../types/music';
import { musicService } from '../services/musicService';
import { TrackCard } from '../components/track/TrackCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';

interface ChartLocationState {
  chart?: MusicChart;
}

export function ChartDetailPage() {
  const { chartId } = useParams<{ chartId: string }>();
  const location = useLocation();
  const stateChart = (location.state as ChartLocationState | null)?.chart;
  const [chart, setChart] = useState<MusicChart | undefined>(stateChart);
  const [entries, setEntries] = useState<MusicChartEntry[]>([]);
  const [tracksById, setTracksById] = useState<Map<string, MusicTrack>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!chartId) return;
    try {
      setLoading(true);
      setError(null);
      const [foundChart, chartEntries, allTracks] = await Promise.all([
        musicService.findChartById(chartId),
        musicService.listChartEntries(chartId),
        musicService.listTracks(),
      ]);
      setChart(foundChart ?? stateChart);
      setEntries(chartEntries);
      setTracksById(new Map(allTracks.map((t) => [t.id, t])));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chart');
    } finally {
      setLoading(false);
    }
  }, [chartId, stateChart]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading chart…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const queue: MusicTrack[] = entries.flatMap((e) => {
    const t = e.track ?? tracksById.get(e.trackId);
    return t ? [t] : [];
  });
  const sorted = [...entries].sort((a, b) => a.rank - b.rank);

  return (
    <div className="page">
      <header className="page-header">
        <p className="breadcrumb">Charts</p>
        <h1>{chart?.title ?? 'Chart'}</h1>
        {chart && (
          <p className="page-subtitle">
            {chart.chartType} · {chart.status}
            {chart.periodStart ? ` · ${chart.periodStart}` : ''}
          </p>
        )}
      </header>
      {sorted.length === 0 ? (
        <EmptyState message="No entries in this chart yet." />
      ) : (
        <ol className="ranked-list">
          {sorted.map((entry) => {
            const track = entry.track ?? tracksById.get(entry.trackId);
            return (
              <li key={entry.id} className="ranked-row">
                <span className="rank-number" aria-label={`Rank ${entry.rank}`}>
                  {entry.rank}
                </span>
                {track ? (
                  <TrackCard track={track} queue={queue} />
                ) : (
                  <div className="entity-card">
                    <h3 className="entity-title">{entry.trackId}</h3>
                    <p className="entity-sub">Score {entry.score}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
