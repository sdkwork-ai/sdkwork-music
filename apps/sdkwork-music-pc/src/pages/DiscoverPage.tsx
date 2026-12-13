import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { MusicAlbum, MusicArtist, MusicChart, MusicPlaylist } from '../types/music';
import { musicService } from '../services/musicService';
import { PlaylistCard } from '../components/playlist/PlaylistCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';

export function DiscoverPage() {
  const [charts, setCharts] = useState<MusicChart[]>([]);
  const [artists, setArtists] = useState<MusicArtist[]>([]);
  const [albums, setAlbums] = useState<MusicAlbum[]>([]);
  const [playlists, setPlaylists] = useState<MusicPlaylist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [c, ar, al, pl] = await Promise.all([
        musicService.listCharts(),
        musicService.listArtists(),
        musicService.listAlbums(),
        musicService.listPlaylists(),
      ]);
      setCharts(c);
      setArtists(ar);
      setAlbums(al);
      setPlaylists(pl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load discover');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading discover…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Discover</h1>
        <p className="page-subtitle">Charts, artists, albums and playlists to explore.</p>
      </header>

      <section aria-label="Charts">
        <h2 className="section-title">Charts</h2>
        {charts.length === 0 ? (
          <EmptyState message="No charts available." />
        ) : (
          <div className="card-grid">
            {charts.map((chart) => (
              <Link
                key={chart.id}
                to={`/charts/${chart.id}`}
                state={{ chart }}
                className="entity-card"
                aria-label={`Open chart ${chart.title}`}
              >
                <div className="entity-cover">📈</div>
                <h3 className="entity-title">{chart.title}</h3>
                <p className="entity-sub">
                  {chart.chartType} · {chart.status}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Artists">
        <h2 className="section-title">Artists</h2>
        {artists.length === 0 ? (
          <EmptyState message="No artists available." />
        ) : (
          <div className="card-grid">
            {artists.map((artist) => (
              <Link
                key={artist.id}
                to={`/artists/${artist.id}`}
                state={{ artist }}
                className="entity-card"
                aria-label={`Open artist ${artist.name}`}
              >
                <div className="entity-cover">🎤</div>
                <h3 className="entity-title">{artist.name}</h3>
                {artist.bio && <p className="entity-sub">{artist.bio}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Albums">
        <h2 className="section-title">Albums</h2>
        {albums.length === 0 ? (
          <EmptyState message="No albums available." />
        ) : (
          <div className="card-grid">
            {albums.map((album) => (
              <Link
                key={album.id}
                to={`/albums/${album.id}`}
                state={{ album }}
                className="entity-card"
                aria-label={`Open album ${album.title}`}
              >
                <div className="entity-cover">💿</div>
                <h3 className="entity-title">{album.title}</h3>
                <p className="entity-sub">{album.artistId}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Playlists">
        <h2 className="section-title">Playlists</h2>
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
    </div>
  );
}
