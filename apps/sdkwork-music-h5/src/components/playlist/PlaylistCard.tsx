import { Link } from 'react-router-dom';
import type { MusicPlaylist } from '../../types/music';
import { mediaUrl } from '../../types/music';

export function PlaylistCard({ playlist }: { playlist: MusicPlaylist }) {
  const cover = mediaUrl(playlist.cover);
  return (
    <Link to={`/playlists/${playlist.id}`} className="playlist-card">
      <span className="playlist-cover">
        {cover ? (
          <img src={cover} alt="" />
        ) : (
          <span className="playlist-cover-placeholder" aria-hidden="true">♫</span>
        )}
      </span>
      <span className="playlist-info">
        <span className="playlist-title">{playlist.title}</span>
        {playlist.description ? <span className="playlist-description">{playlist.description}</span> : null}
        <span className="playlist-track-count">{playlist.trackIds?.length ?? 0} tracks</span>
      </span>
    </Link>
  );
}
