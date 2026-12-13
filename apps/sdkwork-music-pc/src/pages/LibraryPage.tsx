import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  MusicAiGenerationNotification,
  MusicDownloadEntitlement,
  MusicListeningHistoryItem,
  MusicPlaylist,
  MusicTrack,
  MusicUserLibraryItem,
} from '../types/music';
import { musicService } from '../services/musicService';
import { TrackCard } from '../components/track/TrackCard';
import { PlaylistCard } from '../components/playlist/PlaylistCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';
import { formatDate } from '../utils/music';

type Tab = 'saved' | 'history' | 'playlists' | 'downloads' | 'notifications';

export function LibraryPage() {
  const [tab, setTab] = useState<Tab>('saved');
  const [items, setItems] = useState<MusicUserLibraryItem[]>([]);
  const [history, setHistory] = useState<MusicListeningHistoryItem[]>([]);
  const [playlists, setPlaylists] = useState<MusicPlaylist[]>([]);
  const [entitlements, setEntitlements] = useState<MusicDownloadEntitlement[]>([]);
  const [notifications, setNotifications] = useState<MusicAiGenerationNotification[]>([]);
  const [tracksById, setTracksById] = useState<Map<string, MusicTrack>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [libraryItems, historyList, playlistList, entitlementList, notificationList, allTracks] = await Promise.all([
        musicService.listLibraryItems(),
        musicService.listListeningHistory(),
        musicService.listPlaylists(),
        musicService.listDownloadEntitlements(),
        musicService.listGenerationNotifications(),
        musicService.listTracks(),
      ]);
      setItems(libraryItems);
      setHistory(historyList);
      setPlaylists(playlistList);
      setEntitlements(entitlementList);
      setNotifications(notificationList);
      setTracksById(new Map(allTracks.map((t) => [t.id, t])));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load library');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const removeItem = async (libraryItem: MusicUserLibraryItem) => {
    await musicService.deleteLibraryItem(libraryItem.id);
    setItems((prev) => prev.filter((i) => i.id !== libraryItem.id));
  };

  const updateNotification = async (notification: MusicAiGenerationNotification, status: 'read' | 'archived') => {
    const updated = await musicService.updateGenerationNotification(notification.id, status);
    setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, ...updated, status } : n)));
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'saved', label: 'Liked & Saved' },
    { id: 'history', label: 'Listening History' },
    { id: 'playlists', label: 'Playlists' },
    { id: 'downloads', label: 'Downloads' },
    { id: 'notifications', label: 'Notifications' },
  ];

  if (loading) return <LoadingState label="Loading your library…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const historyTracks = history.flatMap((h) => (h.track ? [h.track] : []));

  return (
    <div className="page">
      <header className="page-header">
        <h1>Your Library</h1>
        <p className="page-subtitle">Saved items, history, playlists, downloads and notifications.</p>
      </header>

      <div className="mode-tabs" role="tablist" aria-label="Library sections">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab-button ${tab === t.id ? 'tab-button-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'saved' && (
        <section aria-label="Liked and saved items">
          {items.length === 0 ? (
            <EmptyState message="Nothing saved yet. Like a track or follow a playlist to see it here." />
          ) : (
            <div className="list-stack">
              {items.map((item) => {
                const resolvedTrack = tracksById.get(item.itemId);
                const resolvedPlaylist = playlists.find((p) => p.id === item.itemId);
                return (
                  <div key={item.id} className="row-card row-card-static">
                    <div>
                      <h3>
                        {resolvedTrack?.title ?? resolvedPlaylist?.title ?? `${item.itemType}: ${item.itemId}`}
                      </h3>
                      <p className="entity-sub">
                        {item.itemType} · {item.source} · {item.itemId}
                      </p>
                    </div>
                    <div className="action-row">
                      {resolvedTrack && (
                        <Link to={`/tracks/${resolvedTrack.id}`} state={{ track: resolvedTrack }} className="btn btn-ghost" aria-label={`Open ${resolvedTrack.title}`}>
                          Open
                        </Link>
                      )}
                      {resolvedPlaylist && (
                        <Link to={`/playlists/${resolvedPlaylist.id}`} state={{ playlist: resolvedPlaylist }} className="btn btn-ghost" aria-label={`Open ${resolvedPlaylist.title}`}>
                          Open
                        </Link>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost"
                        aria-label={`Remove ${item.itemId} from library`}
                        onClick={() => void removeItem(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'history' && (
        <section aria-label="Listening history">
          {history.length === 0 ? (
            <EmptyState message="No listening history yet." />
          ) : (
            <>
              <div className="card-grid">
                {historyTracks.map((t) => (
                  <TrackCard key={t.id} track={t} queue={historyTracks} />
                ))}
              </div>
              <ul className="list-stack list-unstyled">
                {history.map((h) => (
                  <li key={h.trackId} className="row-card row-card-static">
                    <div>
                      <h3>{h.trackTitle}</h3>
                      <p className="entity-sub">
                        {h.playCount} plays · last played {formatDate(h.lastPlayedAt)}
                      </p>
                    </div>
                    {h.track && (
                      <Link to={`/tracks/${h.track.id}`} state={{ track: h.track }} className="btn btn-ghost" aria-label={`Open ${h.trackTitle}`}>
                        Open
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {tab === 'playlists' && (
        <section aria-label="Your playlists">
          <p className="field-hint">
            Browse playlists and follow them — new playlists are created from the catalogue, and tracks join via
            “Add to playlist” on any track page.
          </p>
          {playlists.length === 0 ? (
            <EmptyState message="No playlists available." />
          ) : (
            <div className="card-grid">
              {playlists.map((p) => (
                <PlaylistCard key={p.id} playlist={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'downloads' && (
        <section aria-label="Download entitlements">
          {entitlements.length === 0 ? (
            <EmptyState message="No download entitlements." />
          ) : (
            <div className="list-stack">
              {entitlements.map((e) => (
                <div key={e.id} className="row-card row-card-static">
                  <div>
                    <h3>{e.track?.title ?? `Track ${e.trackId}`}</h3>
                    <p className="entity-sub">
                      {e.quality} · expires {formatDate(e.expiresAt)}
                    </p>
                  </div>
                  <span className="status-chip">{e.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'notifications' && (
        <section aria-label="Notifications">
          {notifications.length === 0 ? (
            <EmptyState message="No notifications." />
          ) : (
            <div className="list-stack">
              {notifications.map((n) => (
                <div key={n.id} className="row-card row-card-static">
                  <div>
                    <h3>{n.title ?? n.notificationType}</h3>
                    {n.body && <p className="entity-sub">{n.body}</p>}
                    <p className="entity-sub">{formatDate(n.createdAt)}</p>
                  </div>
                  <div className="action-row">
                    <span className="status-chip">{n.status}</span>
                    {n.taskId && (
                      <Link to={`/generations/${n.taskId}`} className="btn btn-ghost" aria-label="Open related creation">
                        Open
                      </Link>
                    )}
                    {n.status !== 'read' && (
                      <button type="button" className="btn btn-ghost" aria-label="Mark notification as read" onClick={() => void updateNotification(n, 'read')}>
                        Mark read
                      </button>
                    )}
                    {n.status !== 'archived' && (
                      <button type="button" className="btn btn-ghost" aria-label="Archive notification" onClick={() => void updateNotification(n, 'archived')}>
                        Archive
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
