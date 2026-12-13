import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { MusicSearchResult, MusicSearchSuggestion } from '../types/music';
import { musicService } from '../services/musicService';
import { TrackCard } from '../components/track/TrackCard';
import { PlaylistCard } from '../components/playlist/PlaylistCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';

const TYPE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'track', label: 'Tracks' },
  { value: 'album', label: 'Albums' },
  { value: 'artist', label: 'Artists' },
  { value: 'playlist', label: 'Playlists' },
  { value: 'chart', label: 'Charts' },
] as const;

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [input, setInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState('');
  const [suggestions, setSuggestions] = useState<MusicSearchSuggestion[]>([]);
  const [results, setResults] = useState<MusicSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const loadSuggestions = useCallback(async () => {
    try {
      setSuggestions(await musicService.listSearchSuggestions());
    } catch {
      setSuggestions([]);
    }
  }, []);

  const runSearch = useCallback(async (q: string, type: string) => {
    if (!q.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setResults(await musicService.search(q, type || undefined));
      setHasSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSuggestions();
  }, [loadSuggestions]);

  useEffect(() => {
    if (initialQuery) void runSearch(initialQuery, '');
    // Only on mount / initial q.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(input);
    void runSearch(input, typeFilter);
  };

  const grouped = (resourceType: MusicSearchResult['resourceType']) =>
    results.filter((r) => r.resourceType === resourceType);

  return (
    <div className="page">
      <header className="page-header">
        <h1>Search</h1>
        <p className="page-subtitle">Tracks, albums, artists, playlists and charts.</p>
      </header>

      <form className="search-form" onSubmit={submit} role="search">
        <label htmlFor="search-input" className="sr-only">
          Search music
        </label>
        <input
          id="search-input"
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search songs, artists, albums…"
          className="search-input"
        />
        <label htmlFor="search-type" className="sr-only">
          Result type
        </label>
        <select
          id="search-type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="select-input"
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value || 'all'} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary" aria-label="Search">
          Search
        </button>
      </form>

      {suggestions.length > 0 && (
        <section aria-label="Suggestions" className="suggestion-section">
          <h2 className="section-title">Suggested</h2>
          {(['hot', 'personalized', 'scene', 'ai_style', 'history'] as const).map((group) => {
            const items = suggestions.filter((s) => s.suggestionType === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="suggestion-group">
                <span className="suggestion-label">{group}</span>
                <div className="chip-row">
                  {items.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="chip"
                      aria-label={`Search for ${s.displayText}`}
                      onClick={() => {
                        setInput(s.queryText);
                        setQuery(s.queryText);
                        void runSearch(s.queryText, typeFilter);
                      }}
                    >
                      {s.displayText}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {loading ? (
        <LoadingState label="Searching…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void runSearch(query || input, typeFilter)} />
      ) : hasSearched && results.length === 0 ? (
        <EmptyState message={`No results for “${query}”. Try another search.`} />
      ) : (
        <>
          {grouped('track').length > 0 && (
            <section aria-label="Track results">
              <h2 className="section-title">Tracks</h2>
              <div className="card-grid">
                {grouped('track').map(
                  (r) =>
                    r.track && (
                      <TrackCard
                        key={`${r.resourceType}-${r.resourceId}`}
                        track={r.track}
                        queue={grouped('track').flatMap((x) => (x.track ? [x.track] : []))}
                      />
                    ),
                )}
              </div>
            </section>
          )}
          {grouped('album').length > 0 && (
            <section aria-label="Album results">
              <h2 className="section-title">Albums</h2>
              <div className="card-grid">
                {grouped('album').map((r) => (
                  <Link
                    key={`${r.resourceType}-${r.resourceId}`}
                    to={`/albums/${r.resourceId}`}
                    state={{ album: r.album }}
                    className="entity-card"
                    aria-label={`Open album ${r.title}`}
                  >
                    <div className="entity-cover">💿</div>
                    <h3 className="entity-title">{r.title}</h3>
                    {r.subtitle && <p className="entity-sub">{r.subtitle}</p>}
                  </Link>
                ))}
              </div>
            </section>
          )}
          {grouped('artist').length > 0 && (
            <section aria-label="Artist results">
              <h2 className="section-title">Artists</h2>
              <div className="card-grid">
                {grouped('artist').map((r) => (
                  <Link
                    key={`${r.resourceType}-${r.resourceId}`}
                    to={`/artists/${r.resourceId}`}
                    state={{ artist: r.artist }}
                    className="entity-card"
                    aria-label={`Open artist ${r.title}`}
                  >
                    <div className="entity-cover">🎤</div>
                    <h3 className="entity-title">{r.title}</h3>
                    {r.subtitle && <p className="entity-sub">{r.subtitle}</p>}
                  </Link>
                ))}
              </div>
            </section>
          )}
          {grouped('playlist').length > 0 && (
            <section aria-label="Playlist results">
              <h2 className="section-title">Playlists</h2>
              <div className="card-grid">
                {grouped('playlist').map(
                  (r) => r.playlist && <PlaylistCard key={`${r.resourceType}-${r.resourceId}`} playlist={r.playlist} />,
                )}
              </div>
            </section>
          )}
          {grouped('chart').length > 0 && (
            <section aria-label="Chart results">
              <h2 className="section-title">Charts</h2>
              <div className="card-grid">
                {grouped('chart').map((r) => (
                  <Link
                    key={`${r.resourceType}-${r.resourceId}`}
                    to={`/charts/${r.resourceId}`}
                    className="entity-card"
                    aria-label={`Open chart ${r.title}`}
                  >
                    <div className="entity-cover">📈</div>
                    <h3 className="entity-title">{r.title}</h3>
                    {r.subtitle && <p className="entity-sub">{r.subtitle}</p>}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
