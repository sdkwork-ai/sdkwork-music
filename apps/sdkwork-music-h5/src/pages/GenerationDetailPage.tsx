import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type {
  MusicAiGenerationProviderEvent,
  MusicAiGenerationTask,
  MusicAiGenerationTaskStatus,
  MusicTrack,
} from '../types/music';
import { mediaUrl } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';

const NON_TERMINAL: MusicAiGenerationTaskStatus[] = ['queued', 'routing', 'submitted', 'running', 'waiting_webhook'];

const STATUS_LABELS: Record<MusicAiGenerationTaskStatus, string> = {
  queued: 'Queued',
  routing: 'Routing to provider',
  submitted: 'Submitted',
  running: 'Generating your song',
  waiting_webhook: 'Waiting for provider',
  succeeded: 'Ready',
  failed: 'Generation failed',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

function variantToTrack(task: MusicAiGenerationTask, variantId: string, title: string, durationSeconds?: number): MusicTrack {
  const variant = task.variants?.find((v) => v.id === variantId);
  return {
    id: variantId,
    tenantId: task.tenantId,
    artistId: 'ai-artist-1',
    artistName: 'AI Composer',
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title,
    durationSeconds: durationSeconds ?? variant?.durationSeconds ?? task.requestedDurationSeconds ?? 120,
    status: 'published',
    tags: task.styleTags,
    audio: variant?.audio,
  };
}

export function GenerationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const player = usePlayer();
  const [task, setTask] = useState<MusicAiGenerationTask | null>(null);
  const [events, setEvents] = useState<MusicAiGenerationProviderEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const pollRef = useRef<number | null>(null);

  const load = useCallback(async () => {
    if (!id) return null;
    const [data, eventData] = await Promise.all([
      musicService.retrieveGeneration(id),
      musicService.listGenerationEvents(id),
    ]);
    if (data) setTask(data);
    setEvents(eventData);
    setLoading(false);
    return data;
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const data = await load();
      if (cancelled || !data) return;
      if (NON_TERMINAL.includes(data.status)) {
        pollRef.current = window.setInterval(() => {
          void load();
        }, 3000);
      }
    })();
    return () => {
      cancelled = true;
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Stop polling once terminal.
  useEffect(() => {
    if (task && !NON_TERMINAL.includes(task.status) && pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, [task]);

  async function likeVariant(variantId: string, title: string) {
    await musicService.createRecommendationFeedback({
      itemType: 'ai_generation_task',
      itemId: id ?? variantId,
      feedbackType: 'like',
    });
    await musicService.createLibraryItem({ itemType: 'ai_generation_task', itemId: id ?? variantId, source: 'favorite' });
    setNotice(`Liked “${title}” and saved it to your library.`);
  }

  async function addToLibrary(variantId: string) {
    await musicService.createLibraryItem({ itemType: 'ai_generation_task', itemId: variantId, source: 'created' });
    setNotice('Saved to your library.');
  }

  async function checkDownload(title: string) {
    const entitlements = await musicService.listDownloadEntitlements('active');
    const has = entitlements.some((e) => e.trackId === variantTrackId()) || entitlements.length > 0;
    setNotice(
      has
        ? `Download entitled for “${title}”. Use the play button to stream it; downloads unlock in the app build.`
        : `No active download entitlement for “${title}” yet. Streaming is available now.`,
    );
  }

  function variantTrackId(): string {
    return task?.variants?.[0]?.id ?? '';
  }

  function goCreate(mode: 'extend' | 'cover', variantId: string) {
    const variant = task?.variants?.find((v) => v.id === variantId);
    const refUri = mediaUrl(variant?.audio) ?? variantId;
    const q = new URLSearchParams({
      mode,
      prompt: task?.prompt ?? '',
      style: (task?.styleTags ?? []).join(', '),
      referenceDriveUri: refUri,
    });
    if (task?.lyricsPrompt) q.set('lyrics', task.lyricsPrompt);
    navigate(`/create?${q.toString()}`);
  }

  if (loading && !task) return <div className="loading">Loading generation…</div>;
  if (!task) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>Generation not found.</p>
          <Link className="btn" to="/create">Create a song</Link>
        </div>
      </div>
    );
  }

  const isTerminal = !NON_TERMINAL.includes(task.status);
  const variantTracks: MusicTrack[] = (task.variants ?? []).map((v) => variantToTrack(task, v.id, v.title, v.durationSeconds));

  return (
    <div className="page generation-page">
      <header className="page-header">
        <p className="eyebrow">✦ Generation</p>
        <h1>{task.prompt || 'Untitled song'}</h1>
        <p className={`status-pill status-${task.status}`}>{isTerminal ? STATUS_LABELS[task.status] : STATUS_LABELS[task.status] + '…'}</p>
        {task.styleTags.length > 0 ? (
          <div className="chip-row">
            {task.styleTags.map((tag) => <span key={tag} className="chip static">{tag}</span>)}
          </div>
        ) : null}
        <p className="muted">
          {task.providerCode} · {task.providerModel}
          {task.requestedDurationSeconds ? ` · ${task.requestedDurationSeconds}s` : ''}
          {task.variantCount ? ` · ${task.variantCount} variants` : ''}
        </p>
      </header>

      {!isTerminal ? (
        <div className="progress-card" role="status" aria-live="polite">
          <div className="progress-bar indeterminate"><span /></div>
          <p>We’ll keep checking every few seconds. You can leave and reopen this page anytime.</p>
          <button type="button" className="btn" onClick={() => void load()}>Check now</button>
        </div>
      ) : null}

      {task.status === 'failed' ? (
        <div className="error-state">
          <p>This generation failed at the provider. Try again from Create.</p>
          <Link className="btn primary" to={`/create?prompt=${encodeURIComponent(task.prompt)}`}>Retry in Create</Link>
        </div>
      ) : null}

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      {task.variants && task.variants.length > 0 ? (
        <section className="section" aria-label="Variants">
          <div className="section-head"><h2>Variants</h2></div>
          <div className="result-list">
            {task.variants.map((variant) => (
              <div key={variant.id} className="variant-card">
                <div className="variant-main">
                  <button
                    type="button"
                    className="icon-btn lg"
                    aria-label={`Play ${variant.title}`}
                    onClick={() => player.playQueue(variantTracks, variantTracks.findIndex((t) => t.id === variant.id))}
                  >
                    {player.currentTrack?.id === variant.id && player.isPlaying ? '❚❚' : '▶'}
                  </button>
                  <div>
                    <p className="result-title">{variant.title}</p>
                    <p className="result-subtitle">
                      {variant.durationSeconds ? `${Math.floor(variant.durationSeconds / 60)}:${String(variant.durationSeconds % 60).padStart(2, '0')} · ` : ''}
                      {variant.moderationStatus}
                    </p>
                  </div>
                </div>
                <div className="action-row">
                  <button type="button" className="btn small" onClick={() => void likeVariant(variant.id, variant.title)}>♥ Like</button>
                  <button type="button" className="btn small" onClick={() => void addToLibrary(variant.id)}>＋ Library</button>
                  <button type="button" className="btn small" onClick={() => void checkDownload(variant.title)}>Download</button>
                  <button type="button" className="btn small" onClick={() => goCreate('extend', variant.id)}>Extend</button>
                  <button type="button" className="btn small" onClick={() => goCreate('cover', variant.id)}>Cover</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {task.lyricsPrompt ? (
        <section className="section" aria-label="Lyrics">
          <div className="section-head"><h2>Lyrics</h2></div>
          <pre className="lyrics-block">{task.lyricsPrompt}</pre>
        </section>
      ) : null}

      {events.length > 0 ? (
        <section className="section" aria-label="Generation events">
          <div className="section-head"><h2>Activity</h2></div>
          <ul className="event-list">
            {events.map((event) => (
              <li key={event.id}>
                <span className="event-dot" aria-hidden="true" />
                <span>
                  <strong>{event.statusAfter}</strong>
                  <small> via {event.source} · {new Date(event.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Link className="btn block" to="/library">View in Library</Link>
    </div>
  );
}
