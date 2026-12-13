import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { MusicAiGenerationNotification } from '../types/music';
import { musicService } from '../services/musicService';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<MusicAiGenerationNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void musicService.listGenerationNotifications().then((data) => {
      if (cancelled) return;
      setNotifications(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function markRead(notification: MusicAiGenerationNotification) {
    const updated = await musicService.updateGenerationNotification(notification.id, { status: 'read' });
    setNotifications((prev) => prev.map((n) => (n.id === notification.id ? updated : n)));
  }

  async function markAllRead() {
    const unread = notifications.filter((n) => n.status === 'unread');
    const updated = await Promise.all(
      unread.map((n) => musicService.updateGenerationNotification(n.id, { status: 'read' })),
    );
    const byId = new Map(updated.map((n) => [n.id, n]));
    setNotifications((prev) => prev.map((n) => byId.get(n.id) ?? n));
  }

  if (loading) return <div className="loading">Loading notifications…</div>;

  const unreadCount = notifications.filter((n) => n.status === 'unread').length;

  return (
    <div className="page notifications-page">
      <header className="page-header">
        <h1>Notifications</h1>
        <p className="muted">{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}</p>
        {unreadCount > 0 ? (
          <button type="button" className="btn small" onClick={() => void markAllRead()}>Mark all read</button>
        ) : null}
      </header>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <p>No notifications yet. Generation updates will land here.</p>
          <Link className="btn primary" to="/create">Create a song</Link>
        </div>
      ) : (
        <ul className="notification-list">
          {notifications.map((notification) => (
            <li key={notification.id} className={`notification-item${notification.status === 'unread' ? ' unread' : ''}`}>
              <span className="result-glyph" aria-hidden="true">✦</span>
              <div className="notification-main">
                {notification.taskId ? (
                  <Link to={`/generations/${notification.taskId}`} className="result-title">
                    {notification.title ?? 'Generation update'}
                  </Link>
                ) : (
                  <span className="result-title">{notification.title ?? 'Update'}</span>
                )}
                {notification.body ? <p className="muted">{notification.body}</p> : null}
                <small>{new Date(notification.createdAt).toLocaleString()}</small>
              </div>
              {notification.status === 'unread' ? (
                <button type="button" className="btn small" onClick={() => void markRead(notification)}>Mark read</button>
              ) : (
                <span className="muted small-text">Read</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
