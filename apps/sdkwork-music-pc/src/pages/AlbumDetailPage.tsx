import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import type { MusicAlbum, MusicTrack } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { TrackCard } from '../components/track/TrackCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageState';

interface AlbumLocationState {
  album?: MusicAlbum;
}

export function AlbumDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateAlbum = (location.state as AlbumLocationState | null)?.album;
  const { playTrack } = usePlayer();

  const [album, setAlbum] = useState<MusicAlbum | undefined>(stateAlbum);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const [foundAlbum, albumTracks] = await Promise.all([
        musicService.findAlbumById(id),
        musicService.listTracks({ albumId: id }),
      ]);
      setAlbum(foundAlbum ?? stateAlbum);
      setTracks(albumTracks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load album');
    } finally {
      setLoading(false);
    }
  }, [id, stateAlbum]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingState label="Loading album…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div className="page">
      <header className="page-header detail-hero">
        <div className="entity-cover entity-cover-large">💿</div>
        <div>
          <p className="breadcrumb">Album</p>
          <h1>{album?.title ?? id}</h1>
          {album?.artistId && (
            <p className="page-subtitle">
              <Link to={`/artists/${album.artistId}`} aria-label="Open album artist">
                {album.artistId}
              </Link>
              {album.releaseDate ? ` · ${album.releaseDate}` : ''}
            </p>
          )}
          {tracks[0] && (
            <div className="action-row">
              <button
                type="button"
                className="btn btn-primary"
                aria-label="Play all tracks in album"
                onClick={() => playTrack(tracks[0], tracks)}
              >
                ▶ Play all
              </button>
            </div>
          )}
        </div>
      </header>

      <section aria-label="Album tracks">
        <h2 className="section-title">Tracks</h2>
        {tracks.length === 0 ? (
          <EmptyState message="No tracks in this album yet." />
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
