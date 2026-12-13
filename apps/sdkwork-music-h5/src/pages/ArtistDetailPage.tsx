import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { MusicAlbum, MusicArtist, MusicTrack } from '../types/music';
import { mediaUrl } from '../types/music';
import { musicService } from '../services/musicService';
import { usePlayer } from '../providers/PlayerProvider';
import { TrackCard } from '../components/track/TrackCard';

export function ArtistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const player = usePlayer();
  const [artist, setArtist] = useState<MusicArtist | null>(null);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [albums, setAlbums] = useState<MusicAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    void (async () => {
      const [found, trackData, albumData] = await Promise.all([
        musicService.getArtistById(id),
        musicService.listTracks({ artistId: id }),
        musicService.listAlbums({ artistId: id }),
      ]);
      if (cancelled) return;
      setArtist(found);
      setTracks(trackData);
      setAlbums(albumData);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function follow() {
    if (!artist) return;
    await musicService.createLibraryItem({ itemType: 'artist', itemId: artist.id, source: 'followed' });
    await musicService.createRecommendationFeedback({ itemType: 'artist', itemId: artist.id, feedbackType: 'like' });
    setNotice(`Following ${artist.name}.`);
  }

  if (loading) return <div className="loading">Loading artist…</div>;
  if (!artist) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>Artist not found.</p>
          <Link className="btn" to="/search">Browse artists</Link>
        </div>
      </div>
    );
  }

  const avatar = mediaUrl(artist.avatar);

  return (
    <div className="page artist-page">
      <header className="detail-hero center">
        {avatar ? (
          <img className="artist-hero-avatar" src={avatar} alt="" />
        ) : (
          <div className="artist-hero-avatar placeholder" aria-hidden="true">{artist.name.slice(0, 1)}</div>
        )}
        <h1>{artist.name}</h1>
        {artist.bio ? <p className="muted">{artist.bio}</p> : null}
        <div className="action-row center">
          <button type="button" className="btn primary" disabled={tracks.length === 0} onClick={() => player.playQueue(tracks, 0)}>▶ Play</button>
          <button type="button" className="btn" onClick={() => void follow()}>♡ Follow</button>
        </div>
      </header>

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      {tracks.length > 0 ? (
        <section className="section" aria-label="Popular songs">
          <div className="section-head"><h2>Popular</h2></div>
          <div className="result-list">
            {tracks.map((track) => <TrackCard key={track.id} track={track} queue={tracks} />)}
          </div>
        </section>
      ) : (
        <div className="empty-state">No published songs for this artist yet.</div>
      )}

      {albums.length > 0 ? (
        <section className="section" aria-label="Albums">
          <div className="section-head"><h2>Albums</h2></div>
          <div className="result-list">
            {albums.map((album) => (
              <Link key={album.id} to={`/search?q=${encodeURIComponent(album.title)}`} className="result-row">
                <span className="result-glyph" aria-hidden="true">◎</span>
                <span>
                  <span className="result-title">{album.title}</span>
                  <span className="result-subtitle">Album{album.releaseDate ? ` · ${new Date(album.releaseDate).getFullYear()}` : ''}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <Link className="btn block" to={`/create?prompt=${encodeURIComponent(`A song in the style of ${artist.name}`)}`}>
        ✦ Create in this style
      </Link>
    </div>
  );
}
