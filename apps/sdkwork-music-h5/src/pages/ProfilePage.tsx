import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  MusicAiGenerationNotification,
  MusicDownloadEntitlement,
  MusicListeningHistoryItem,
  MusicUserLibraryItem,
} from '../types/music';
import { musicService } from '../services/musicService';

export function ProfilePage() {
  const [libraryCount, setLibraryCount] = useState(0);
  const [history, setHistory] = useState<MusicListeningHistoryItem[]>([]);
  const [entitlements, setEntitlements] = useState<MusicDownloadEntitlement[]>([]);
  const [notifications, setNotifications] = useState<MusicAiGenerationNotification[]>([]);
  const [library, setLibrary] = useState<MusicUserLibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [libraryData, historyData, entitlementData, notificationData] = await Promise.all([
        musicService.listLibraryItems(),
        musicService.listListeningHistory(),
        musicService.listDownloadEntitlements(),
        musicService.listGenerationNotifications(),
      ]);
      if (cancelled) return;
      setLibrary(libraryData);
      setLibraryCount(libraryData.length);
      setHistory(historyData);
      setEntitlements(entitlementData);
      setNotifications(notificationData);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function markRead(notification: MusicAiGenerationNotification) {
    const updated = await musicService.updateGenerationNotification(notification.id, { status: 'read' });
    setNotifications((prev) => prev.map((n) => (n.id === notification.id ? updated : n)));
  }

  const totalPlays = history.reduce((sum, h) => sum + h.playCount, 0);
  const unread = notifications.filter((n) => n.status === 'unread');
  const activeEntitlements = entitlements.filter((e) => e.status === 'active');
  const topTrack = [...history].sort((a, b) => b.playCount - a.playCount)[0];

  if (loading) return <div className="loading">Loading profile…</div>;

  return (
    <div className="page profile-page">
      <header className="profile-hero">
        <div className="profile-avatar" aria-hidden="true">◆</div>
        <h1>Your Music</h1>
        <p className="muted">Signed in with SDKWork</p>
        <div className="stat-row">
          <span><strong>{libraryCount}</strong><small>Saved</small></span>
          <span><strong>{totalPlays}</strong><small>Plays</small></span>
          <span><strong>{activeEntitlements.length}</strong><small>Downloads</small></span>
          <span><strong>{unread.length}</strong><small>Unread</small></span>
        </div>
      </header>

      <section className="section" aria-label="Listening summary">
        <div className="section-head"><h2>Listening summary</h2></div>
        {history.length === 0 ? (
          <div className="empty-state">Play some songs and your summary will appear here.</div>
        ) : (
          <div className="summary-card">
            <p>
              You played <strong>{history.length}</strong> tracks <strong>{totalPlays}</strong> times
              {topTrack ? <> — top track: <Link to={`/tracks/${topTrack.trackId}`}>{topTrack.trackTitle}</Link></> : null}.
            </p>
            <Link className="btn small" to="/library">Open listening history</Link>
          </div>
        )}
      </section>

      <section className="section" aria-label="Download entitlements">
        <div className="section-head">
          <h2>Downloads</h2>
          <Link to="/library" className="btn small">Manage</Link>
        </div>
        {activeEntitlements.length === 0 ? (
          <div className="empty-state">No active download entitlements.</div>
        ) : (
          <ul className="history-list">
            {activeEntitlements.map((e) => (
              <li key={e.id}>
                <Link to={`/tracks/${e.trackId}`} className="result-title">{e.track?.title ?? e.trackId}</Link>
                <small>{e.quality} quality · active</small>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section" aria-label="Notifications">
        <div className="section-head">
          <h2>Notifications</h2>
          <Link to="/notifications" className="btn small">View all</Link>
        </div>
        {unread.length === 0 ? (
          <div className="empty-state">No unread notifications.</div>
        ) : (
          <ul className="notification-list">
            {unread.slice(0, 3).map((n) => (
              <li key={n.id} className="notification-item unread">
                <span className="result-glyph" aria-hidden="true">✦</span>
                <div className="notification-main">
                  <span className="result-title">{n.title ?? 'Generation update'}</span>
                  {n.body ? <p className="muted">{n.body}</p> : null}
                </div>
                <button type="button" className="btn small" onClick={() => void markRead(n)}>Mark read</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section" aria-label="Saved items summary">
        <div className="section-head"><h2>Saved items</h2></div>
        {library.length === 0 ? (
          <div className="empty-state">Nothing saved yet — like a song to start your library.</div>
        ) : (
          <ul className="history-list">
            {library.slice(0, 5).map((item) => (
              <li key={item.id}>
                <span className="result-title">{item.itemType}</span>
                <small>{item.source}</small>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section about-section" aria-label="About">
        <div className="section-head"><h2>About SDKWork Music</h2></div>
        <p className="muted">
          SDKWork Music H5 — stream, discover charts, and create original songs with AI
          (simple prompt or custom lyrics &amp; styles, extend &amp; cover). Your tenant is
          resolved by the server from your sign-in; this app never asks you to pick one.
        </p>
        <div className="action-row">
          <Link className="btn" to="/create">✦ Create a song</Link>
          <Link className="btn" to="/library">Library</Link>
        </div>
      </section>
    </div>
  );
}
