import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { AuthGate } from './AuthGate';
import { AppProviders } from './providers/AppProviders';
import { PlayerBar } from './components/player/PlayerBar';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { ChartDetailPage } from './pages/ChartDetailPage';
import { CreatePage } from './pages/CreatePage';
import { GenerationsPage } from './pages/GenerationsPage';
import { GenerationDetailPage } from './pages/GenerationDetailPage';
import { LibraryPage } from './pages/LibraryPage';
import { PlaylistDetailPage } from './pages/PlaylistDetailPage';
import { TrackDetailPage } from './pages/TrackDetailPage';
import { ArtistDetailPage } from './pages/ArtistDetailPage';
import { AlbumDetailPage } from './pages/AlbumDetailPage';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: '⌂', end: true },
  { to: '/search', label: 'Search', icon: '⌕' },
  { to: '/discover', label: 'Discover', icon: '◎' },
  { to: '/create', label: 'Create', icon: '✨' },
  { to: '/generations', label: 'My Creations', icon: '🎵' },
  { to: '/library', label: 'Library', icon: '▤' },
] as const;

export default function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <AuthGate>
          <div className="app-shell">
            <aside className="sidebar" aria-label="Primary">
              <div className="sidebar-brand">
                <span className="sidebar-logo" aria-hidden="true">
                  ♪
                </span>
                <span className="sidebar-brand-text">SDKWork Music</span>
              </div>
              <nav className="sidebar-nav" aria-label="Main navigation">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={'end' in item ? item.end : undefined}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                    aria-label={item.label}
                  >
                    <span aria-hidden="true">{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <div className="sidebar-footer">
                <SidebarCreateLink />
              </div>
            </aside>
            <div className="app-content">
              <main className="app-main">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/discover" element={<DiscoverPage />} />
                  <Route path="/charts/:chartId" element={<ChartDetailPage />} />
                  <Route path="/create" element={<CreatePage />} />
                  <Route path="/generations" element={<GenerationsPage />} />
                  <Route path="/generations/:generationId" element={<GenerationDetailPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/playlists/:playlistId" element={<PlaylistDetailPage />} />
                  <Route path="/tracks/:trackId" element={<TrackDetailPage />} />
                  <Route path="/artists/:id" element={<ArtistDetailPage />} />
                  <Route path="/albums/:id" element={<AlbumDetailPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </main>
            </div>
            <PlayerBar />
          </div>
        </AuthGate>
      </AppProviders>
    </BrowserRouter>
  );
}

function SidebarCreateLink() {
  return (
    <NavLink to="/create" className="sidebar-create" aria-label="Create music with AI">
      + Create music
    </NavLink>
  );
}
