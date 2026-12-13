import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import type {
  MusicAiGenerationProviderEvent,
  MusicAiGenerationTask,
  MusicDownloadEntitlement,
} from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';
import { audioUrl, formatDate, formatDuration, variantToTrack } from '../utils/music';

const TERMINAL = new Set(['succeeded', 'failed', 'cancelled', 'expired']);

interface GenerationLocationState {
  generation?: MusicAiGenerationTask;
}

export function GenerationDetailPage() {
  const { generationId } = useParams<{ generationId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();
  const stateGeneration = (location.state as GenerationLocationState | null)?.generation;

  const [task, setTask] = useState<MusicAiGenerationTask | undefined>(stateGeneration);
  const [events, setEvents] = useState<MusicAiGenerationProviderEvent[]>([]);
  const [entitlements, setEntitlements] = useState<MusicDownloadEntitlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!generationId) return;
    try {
      setError(null);
      const [retrieved, eventList, entitlementList] = await Promise.all([
        musicService.retrieveGeneration(generationId),
        musicService.listGenerationEvents(generationId),
        musicService.listDownloadEntitlements(),
      ]);
      setTask(retrieved);
      setEvents(eventList);
      setEntitlements(entitlementList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load generation');
    } finally {
      setLoading(false);
    }
  }, [generationId]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  useEffect(() => {
    if (!task || TERMINAL.has(task.status) || !generationId) return;
    const timer = window.setInterval(() => {
      void musicService
        .retrieveGeneration(generationId)
        .then((fresh) => setTask(fresh))
        .catch(() => undefined);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [task?.status, generationId, task]);

  const variantTracks = useMemo(
    () => (task?.variants ?? []).map((v) => variantToTrack(v, task)),
    [task],
  );

  const entitlementFor = useCallback(
    (audioAssetId?: string, variantId?: string) =>
      entitlements.find(
        (e) =>
          e.status === 'active' &&
          (e.audioAssetId === audioAssetId || e.trackId === audioAssetId || e.trackId === variantId),
      ),
    [entitlements],
  );

  const handleExtend = (mode: 'extend' | 'cover', variantTitle: string, uri?: string) => {
    const params = new URLSearchParams();
    params.set('mode', mode);
    if (uri) params.set('referenceDriveUri', uri);
    params.set('referenceTitle', variantTitle);
    if (task?.prompt) params.set('prompt', task.prompt);
    if (task?.styleTags?.length) params.set('style', task.styleTags.join(','));
    if (task?.lyricsPrompt) params.set('lyrics', task.lyricsPrompt);
    navigate(`/create?${params.toString()}`);
  };

  const handleLike = async (variantId: string, audioAssetId?: string) => {
    const itemId = audioAssetId ?? variantId;
    await musicService.createRecommendationFeedback({ itemType: 'track', itemId, feedbackType: 'like' });
    await musicService.createLibraryItem({ itemType: 'track', itemId, source: 'favorite' });
    setMessage('Liked and saved to your library.');
  };

  const handleAddToLibrary = async () => {
    if (!task) return;
    await musicService.createLibraryItem({ itemType: 'ai_generation_task', itemId: task.id, source: 'created' });
    setMessage('Added to your library as a creation.');
  };

  if (loading && !task) return <LoadingState label="Loading creation…" />;
  if (error && !task) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div className="page">
      <header className="page-header">
        <p className="breadcrumb">
          <Link to="/generations" aria-label="Back to my creations">
            ← My Creations
          </Link>
        </p>
        <h1>{task?.variants?.[0]?.title ?? task?.prompt ?? 'AI Creation'}</h1>
        {task && (
          <p className="page-subtitle">
            {task.providerCode} · {task.providerModel} · {task.generationMode} · {formatDate(task.createdAt)}
          </p>
        )}
        {task && <span className="status-chip status-chip-large">{task.status}</span>}
        {task && !TERMINAL.has(task.status) && <p className="field-hint">Waiting for the provider… this page refreshes automatically.</p>}
      </header>

      {message && (
        <div className="banner" role="status">
          {message}
        </div>
      )}
      {error && <ErrorState message={error} onRetry={() => void load()} />}

      {task?.prompt && (
        <section className="detail-panel" aria-label="Prompt">
          <h2 className="section-title">Prompt</h2>
          <p>{task.prompt}</p>
          {task.lyricsPrompt && <pre className="lyrics-block">{task.lyricsPrompt}</pre>}
          {task.styleTags.length > 0 && <p className="tag-row">{task.styleTags.join(' · ')}</p>}
        </section>
      )}

      <section aria-label="Variants">
        <h2 className="section-title">Variants</h2>
        {!task?.variants || task.variants.length === 0 ? (
          <EmptyState message="No variants yet — generation is still in progress." />
        ) : (
          <div className="variant-grid">
            {task.variants.map((variant) => {
              const synthetic = variantToTrack(variant, task);
              const isCurrent = currentTrack?.id === synthetic.id;
              const uri = audioUrl(variant.audio);
              const entitlement = entitlementFor(variant.audioAssetId, variant.id);
              return (
                <article key={variant.id} className="variant-card">
                  <div className="entity-cover">✨</div>
                  <h3 className="entity-title">{variant.title}</h3>
                  <p className="entity-sub">{formatDuration(variant.durationSeconds)}</p>
                  <div className="action-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      aria-label={`Play ${variant.title}`}
                      onClick={() => (isCurrent ? togglePlay() : playTrack(synthetic, variantTracks))}
                    >
                      {isCurrent && isPlaying ? '⏸ Pause' : '▶ Play'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      aria-label={`Like ${variant.title}`}
                      onClick={() => void handleLike(variant.id, variant.audioAssetId)}
                    >
                      ♥ Like
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => void handleAddToLibrary()} aria-label="Add creation to library">
                      + Library
                    </button>
                  </div>
                  <div className="action-row">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      aria-label={`Extend ${variant.title}`}
                      onClick={() => handleExtend('extend', variant.title, uri)}
                    >
                      Extend
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      aria-label={`Cover ${variant.title}`}
                      onClick={() => handleExtend('cover', variant.title, uri)}
                    >
                      Cover
                    </button>
                    {entitlement ? (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        aria-label={`Download ${variant.title}`}
                        onClick={() => {
                          if (uri) window.open(uri, '_blank', 'noopener,noreferrer');
                          else setMessage('Download entitlement is active, but this demo variant has no audio URL yet.');
                        }}
                      >
                        ⬇ Download ({entitlement.quality})
                      </button>
                    ) : (
                      <span className="field-hint">No active download entitlement</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section aria-label="Events">
        <h2 className="section-title">Activity</h2>
        {events.length === 0 ? (
          <EmptyState message="No provider events recorded." />
        ) : (
          <ul className="timeline">
            {events.map((event) => (
              <li key={event.id} className="timeline-item">
                <span className="status-chip">{event.statusAfter}</span>
                <span>{event.eventType}</span>
                <span className="entity-sub">{formatDate(event.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
