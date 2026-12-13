import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { usePlayer } from '../providers/PlayerProvider';
import { mediaUrl } from '../types/music';

const TAB_ROOTS = ['/', '/search', '/create', '/library', '/profile'];

interface TabItem {
  to: string;
  label: string;
  glyph: string;
  activeGlyph: string;
  center?: boolean;
}

const TABS: TabItem[] = [
  { to: '/', label: 'Home', glyph: '⌂', activeGlyph: '⌂' },
  { to: '/search', label: 'Search', glyph: '○', activeGlyph: '◎' },
  { to: '/create', label: 'Create', glyph: '+', activeGlyph: '+', center: true },
  { to: '/library', label: 'Library', glyph: '☰', activeGlyph: '☰' },
  { to: '/profile', label: 'Profile', glyph: '◇', activeGlyph: '◆' },
];

function normalize(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function MobileShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const pathname = normalize(location.pathname);
  const showTabBar = TAB_ROOTS.includes(pathname);
  const { currentTrack, isPlaying, togglePlay } = usePlayer();
  const onTrackDetail = pathname.startsWith('/tracks/');
  const cover = mediaUrl(currentTrack?.audio);

  return (
    <div className={`mobile-shell${showTabBar ? ' has-tabbar' : ''}`}>
      <main className="mobile-content">{children}</main>

      {currentTrack && !onTrackDetail ? (
        <div className="mini-player" data-testid="mini-player">
          <Link to={`/tracks/${currentTrack.id}`} className="mini-player-main" aria-label={`Open player for ${currentTrack.title}`}>
            {cover ? (
              <img className="mini-cover" src={cover} alt="" />
            ) : (
              <span className="mini-cover placeholder" aria-hidden="true">♪</span>
            )}
            <span className="mini-meta">
              <span className="mini-title">{currentTrack.title}</span>
              <span className="mini-artist">{currentTrack.artistName ?? 'Unknown Artist'}</span>
            </span>
          </Link>
          <button type="button" className="mini-toggle" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? '❚❚' : '▶'}
          </button>
        </div>
      ) : null}

      {showTabBar ? (
        <nav className="tab-bar" aria-label="Primary">
          {TABS.map((tab) =>
            tab.center ? (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) => `tab-item tab-center${isActive ? ' active' : ''}`}
                aria-label={tab.label}
              >
                <span className="tab-center-fab" aria-hidden="true">{tab.glyph}</span>
                <span className="tab-label">{tab.label}</span>
              </NavLink>
            ) : (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                className={({ isActive }) => `tab-item${isActive ? ' active' : ''}`}
                aria-label={tab.label}
              >
                {({ isActive }) => (
                  <>
                    <span className="tab-glyph" aria-hidden="true">{isActive ? tab.activeGlyph : tab.glyph}</span>
                    <span className="tab-label">{tab.label}</span>
                  </>
                )}
              </NavLink>
            ),
          )}
        </nav>
      ) : null}
    </div>
  );
}
