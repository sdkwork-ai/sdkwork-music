import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  MusicAiGenerationTask,
  MusicDownloadEntitlement,
  MusicListeningHistoryItem,
  MusicPlaylist,
  MusicUserLibraryItem,
} from '../types/music';
import { musicService } from '../services/musicService';
import { TrackCard } from '../components/track/TrackCard';
import { PlaylistCard } from '../components/playlist/PlaylistCard';

export function LibraryPage() {
  const [items, setItems] = useState<MusicUserLibraryItem[]>([]);
  const [history, setHistory] = useState<MusicListeningHistoryItem[]>([]);
  const [entitlements, setEntitlements] = useState<MusicDownloadEntitlement[]>([]);
  const [generations, setGenerations] = useState<MusicAiGenerationTask[]>([]);
  const [followedPlaylists, setFollowedPlaylists] = useState<MusicPlaylist[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [library, historyData, entitlementData, generationData, playlistData] = await Promise.all([
        musicService.listLibraryItems(),
        musicService.listListeningHistory(),
        musicService.listDownloadEntitlements(),
        musicService.listGenerations(),
        musicService.listPlaylists({}),
      ]);
      if (cancelled) return;
      setItems(library);
      setHistory(historyData);
      setEntitlements(entitlementData);
      setGenerations(generationData);
      const followedIds = new Set(library.filter((i) => i.itemType === 'playlist').map((i) => i.itemId));
      setFollowedPlaylists(playlistData.filter((p) => followedIds.has(p.id)));
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function removeItem(item: MusicUserLibraryItem) {
    await musicService.deleteLibraryItem(item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    if (item.itemType === 'playlist') {
      setFollowedPlaylists((prev) => prev.filter((p) => p.id !== item.itemId));
    }
    setNotice('Removed from your library.');
  }

  if (loading) return <div className="loading">Loading your library…</div>;

  const savedTracks = history.map((h) => h.track).filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="page library-page">
      <header className="page-header">
        <h1>Your Library</h1>
        <div className="quick-links">
          <Link className="chip" to="/notifications">Notifications</Link>
          <Link className="chip" to="/create">✦ New creation</Link>
          <Link className="chip" to="/profile">Profile</Link>
        </div>
      </header>

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      <section className="section" aria-label="Saved songs">
        <div className="section-head"><h2>Saved &amp; recent songs</h2></div>
        {savedTracks.length === 0 ? (
          <div className="empty-state">
            Nothing saved yet. Tap ♥ Like on any song, or browse{' '}
            <Link to="/search">Discover</Link>.
          </div>
        ) : (
          <div className="result-list">
            {savedTracks.map((t) => <TrackCard key={t.id} track={t} queue={savedTracks} />)}
          </div>
        )}
      </section>

      <section className="section" aria-label="Playlists you follow">
        <div className="section-head"><h2>Playlists you follow</h2></div>
        {followedPlaylists.length === 0 ? (
          <div className="empty-state">Follow a playlist and it will show up here.</div>
        ) : (
          <div className="result-list">
            {followedPlaylists.map((p) => <PlaylistCard key={p.id} playlist={p} />)}
          </div>
        )}
      </section>

      <section className="section" aria-label="Your generations">
        <div className="section-head">
          <h2>Your creations</h2>
          <Link to="/create" className="btn small">✦ Create</Link>
        </div>
        {generations.length === 0 ? (
          <div className="empty-state">No generations yet. Your first song is one prompt away.</div>
        ) : (
          <div className="result-list">
            {generations.map((gen) => (
              <Link key={gen.id} to={`/generations/${gen.id}`} className="result-row">
                <span className="result-glyph" aria-hidden="true">✦</span>
                <span>
                  <span className="result-title">{gen.prompt}</span>
                  <span className="result-subtitle">{gen.status} · {gen.providerModel}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-label="Listening history">
        <div className="section-head"><h2>Listening history</h2></div>
        {history.length === 0 ? (
          <div className="empty-state">Songs you play will appear here.</div>
        ) : (
          <ul className="history-list">
            {history.map((item) => (
              <li key={item.trackId}>
                <Link to={`/tracks/${item.trackId}`} className="result-title">{item.trackTitle}</Link>
                <small>Played {item.playCount}× · {new Date(item.lastPlayedAt).toLocaleDateString()}</small>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section" aria-label="Download entitlements">
        <div className="section-head"><h2>Download entitlements</h2></div>
        {entitlements.length === 0 ? (
          <div className="empty-state">No download entitlements yet.</div>
        ) : (
          <ul className="history-list">
            {entitlements.map((e) => (
              <li key={e.id}>
                <Link to={`/tracks/${e.trackId}`} className="result-title">{e.track?.title ?? e.trackId}</Link>
                <small>{e.quality} · {e.status}{e.expiresAt ? ` · expires ${new Date(e.expiresAt).toLocaleDateString()}` : ''}</small>
              </li>
            ))}
          </ul>
        )}
      </section>

      {items.length > 0 ? (
        <section className="section" aria-label="All saved items">
          <div className="section-head"><h2>All saved items</h2></div>
          <ul className="library-items">
            {items.map((item) => (
              <li key={item.id}>
                <span>
                  <strong>{item.itemType}</strong>
                  <small>{item.source}</small>
                </span>
                <button type="button" className="btn small" onClick={() => void removeItem(item)} aria-label={`Remove ${item.itemType} from library`}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
