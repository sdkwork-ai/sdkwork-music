import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import type { MusicAlbum, MusicArtist, MusicTrack } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { TrackCard } from '../components/track/TrackCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';

interface ArtistLocationState {
  artist?: MusicArtist;
}

export function ArtistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateArtist = (location.state as ArtistLocationState | null)?.artist;
  const { playTrack } = usePlayer();

  const [artist, setArtist] = useState<MusicArtist | undefined>(stateArtist);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [albums, setAlbums] = useState<MusicAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const [foundArtist, artistTracks, artistAlbums] = await Promise.all([
        musicService.findArtistById(id),
        musicService.listTracks({ artistId: id }),
        musicService.listAlbums({ artistId: id }),
      ]);
      setArtist(foundArtist ?? stateArtist);
      setTracks(artistTracks);
      setAlbums(artistAlbums);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load artist');
    } finally {
      setLoading(false);
    }
  }, [id, stateArtist]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading artist…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div className="page">
      <header className="page-header detail-hero">
        <div className="entity-cover entity-cover-large">🎤</div>
        <div>
          <p className="breadcrumb">Artist</p>
          <h1>{artist?.name ?? id}</h1>
          {artist?.bio && <p className="page-subtitle">{artist.bio}</p>}
          {tracks[0] && (
            <div className="action-row">
              <button
                type="button"
                className="btn btn-primary"
                aria-label={`Play all songs by ${artist?.name ?? 'artist'}`}
                onClick={() => playTrack(tracks[0], tracks)}
              >
                ▶ Play all
              </button>
            </div>
          )}
        </div>
      </header>

      {albums.length > 0 && (
        <section aria-label="Albums by artist">
          <h2 className="section-title">Albums</h2>
          <div className="card-grid">
            {albums.map((album) => (
              <Link key={album.id} to={`/albums/${album.id}`} state={{ album }} className="entity-card" aria-label={`Open album ${album.title}`}>
                <div className="entity-cover">💿</div>
                <h3 className="entity-title">{album.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Tracks by artist">
        <h2 className="section-title">Tracks</h2>
        {tracks.length === 0 ? (
          <EmptyState message="No tracks by this artist yet." />
        ) : (
          <div className="card-grid">
            {tracks.map((t) => (
              <TrackCard key={t.id} track={t} queue={tracks} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
