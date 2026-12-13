import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type {
  MusicAlbum,
  MusicArtist,
  MusicChart,
  MusicPlaylist,
  MusicSearchResult,
  MusicSearchSuggestion,
  MusicTrack,
} from '../types/music';
import { musicService } from '../services/musicService';
import { TrackCard } from '../components/track/TrackCard';
import { PlaylistCard } from '../components/playlist/PlaylistCard';

type GroupKey = 'track' | 'artist' | 'album' | 'playlist' | 'chart';

const GROUP_LABELS: Record<GroupKey, string> = {
  track: 'Songs',
  artist: 'Artists',
  album: 'Albums',
  playlist: 'Playlists',
  chart: 'Charts',
};

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(initialQuery);
  const [results, setResults] = useState<MusicSearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<MusicSearchSuggestion[]>([]);
  const [charts, setCharts] = useState<MusicChart[]>([]);
  const [artists, setArtists] = useState<MusicArtist[]>([]);
  const [albums, setAlbums] = useState<MusicAlbum[]>([]);
  const [playlists, setPlaylists] = useState<MusicPlaylist[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [sg, ch, ar, al, pl] = await Promise.all([
        musicService.searchSuggestions(),
        musicService.listCharts({ status: 'active' }),
        musicService.listArtists({}),
        musicService.listAlbums({}),
        musicService.listPlaylists({}),
      ]);
      if (cancelled) return;
      setSuggestions(sg);
      setCharts(ch);
      setArtists(ar);
      setAlbums(al);
      setPlaylists(pl);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!submitted.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void musicService
      .search(submitted.trim())
      .then((data) => {
        if (!cancelled) setResults(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [submitted]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    setSubmitted(q);
    setParams(q ? { q } : {});
  }

  function grouped(key: GroupKey): MusicSearchResult[] {
    return results.filter((r) => r.resourceType === key);
  }

  const trackQueue: MusicTrack[] = grouped('track')
    .map((r) => r.track)
    .filter((t): t is MusicTrack => Boolean(t));

  const hasResults = submitted.trim().length > 0;

  return (
    <div className="page search-page">
      <header className="page-header">
        <h1>Search</h1>
        <form className="search-form" onSubmit={onSubmit} role="search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Songs, artists, albums, playlists…"
            aria-label="Search music"
          />
          <button type="submit" className="btn primary">Search</button>
        </form>
      </header>

      {loading ? <div className="loading">Searching…</div> : null}

      {hasResults && !loading ? (
        <div className="search-results">
          {results.length === 0 ? (
            <div className="empty-state">No results for “{submitted}”. Try a different search.</div>
          ) : (
            (Object.keys(GROUP_LABELS) as GroupKey[]).map((key) => {
              const items = grouped(key);
              if (items.length === 0) return null;
              return (
                <section key={key} className="section" aria-label={GROUP_LABELS[key]}>
                  <div className="section-head"><h2>{GROUP_LABELS[key]}</h2></div>
                  <div className="result-list">
                    {items.map((item) => {
                      if (key === 'track' && item.track) {
                        return <TrackCard key={item.resourceId} track={item.track} queue={trackQueue} />;
                      }
                      if (key === 'playlist' && item.playlist) {
                        return <PlaylistCard key={item.resourceId} playlist={item.playlist} />;
                      }
                      const to =
                        key === 'artist'
                          ? `/artists/${item.resourceId}`
                          : key === 'chart'
                            ? `/charts/${item.resourceId}`
                            : key === 'album'
                              ? `/search?q=${encodeURIComponent(item.title)}`
                              : `/playlists/${item.resourceId}`;
                      return (
                        <Link key={item.resourceId} to={to} className="result-row">
                          <span className="result-glyph" aria-hidden="true">
                            {key === 'artist' ? '◇' : key === 'album' ? '◎' : key === 'chart' ? '☰' : '♫'}
                          </span>
                          <span>
                            <span className="result-title">{item.title}</span>
                            {item.subtitle ? <span className="result-subtitle">{item.subtitle}</span> : null}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      ) : null}

      {!hasResults ? (
        <>
          {suggestions.length > 0 ? (
            <section className="section" aria-label="Suggestions">
              <div className="section-head"><h2>Trending searches</h2></div>
              <div className="chip-row">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="chip"
                    onClick={() => {
                      setQuery(s.queryText);
                      setSubmitted(s.queryText);
                      setParams({ q: s.queryText });
                    }}
                  >
                    {s.displayText}
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {charts.length > 0 ? (
            <section className="section" aria-label="Browse charts">
              <div className="section-head"><h2>Charts</h2></div>
              <div className="result-list">
                {charts.map((chart) => (
                  <Link key={chart.id} to={`/charts/${chart.id}`} className="result-row">
                    <span className="result-glyph" aria-hidden="true">☰</span>
                    <span>
                      <span className="result-title">{chart.title}</span>
                      <span className="result-subtitle">{chart.chartType}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {artists.length > 0 ? (
            <section className="section" aria-label="Browse artists">
              <div className="section-head"><h2>Artists</h2></div>
              <div className="h-scroll">
                {artists.map((artist) => (
                  <Link key={artist.id} to={`/artists/${artist.id}`} className="artist-chip-card">
                    <span className="artist-avatar" aria-hidden="true">{artist.name.slice(0, 1)}</span>
                    <span>{artist.name}</span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {albums.length > 0 ? (
            <section className="section" aria-label="Browse albums">
              <div className="section-head"><h2>Albums</h2></div>
              <div className="result-list">
                {albums.map((album) => (
                  <button
                    key={album.id}
                    type="button"
                    className="result-row"
                    onClick={() => {
                      setQuery(album.title);
                      setSubmitted(album.title);
                      setParams({ q: album.title });
                    }}
                  >
                    <span className="result-glyph" aria-hidden="true">◎</span>
                    <span>
                      <span className="result-title">{album.title}</span>
                      <span className="result-subtitle">Album</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {playlists.length > 0 ? (
            <section className="section" aria-label="Browse playlists">
              <div className="section-head"><h2>Playlists</h2></div>
              <div className="result-list">
                {playlists.map((playlist) => (
                  <PlaylistCard key={playlist.id} playlist={playlist} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
