import { Link } from 'react-router-dom';
import type { MusicPlaylist } from '../../types/music';
import { audioUrl } from '../../utils/music';

interface PlaylistCardProps {
  playlist: MusicPlaylist;
}

export function PlaylistCard({ playlist }: PlaylistCardProps) {
  const cover = audioUrl(playlist.cover);
  const count = playlist.trackIds?.length ?? 0;
  return (
    <Link
      to={`/playlists/${playlist.id}`}
      state={{ playlist }}
      className="playlist-card playlist-card-link"
      aria-label={`Open playlist ${playlist.title}`}
    >
      <div className="playlist-cover">
        {cover ? (
          <img src={cover} alt={playlist.title} />
        ) : (
          <div className="playlist-cover-placeholder">
            <span>♫</span>
          </div>
        )}
      </div>
      <div className="playlist-info">
        <h3 className="playlist-title">{playlist.title}</h3>
        {playlist.description && <p className="playlist-description">{playlist.description}</p>}
        <p className="playlist-track-count">{count} tracks</p>
      </div>
    </Link>
  );
}
