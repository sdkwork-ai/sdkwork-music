import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthGate } from './AuthGate';
import { AppProviders } from './providers/AppProviders';
import { MobileShell } from './shell/MobileShell';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { CreatePage } from './pages/CreatePage';
import { GenerationDetailPage } from './pages/GenerationDetailPage';
import { LibraryPage } from './pages/LibraryPage';
import { ProfilePage } from './pages/ProfilePage';
import { TrackDetailPage } from './pages/TrackDetailPage';
import { PlaylistDetailPage } from './pages/PlaylistDetailPage';
import { ChartDetailPage } from './pages/ChartDetailPage';
import { ArtistDetailPage } from './pages/ArtistDetailPage';
import { NotificationsPage } from './pages/NotificationsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <AuthGate>
          <MobileShell>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/create" element={<CreatePage />} />
              <Route path="/generations/:id" element={<GenerationDetailPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/tracks/:id" element={<TrackDetailPage />} />
              <Route path="/playlists/:id" element={<PlaylistDetailPage />} />
              <Route path="/charts/:id" element={<ChartDetailPage />} />
              <Route path="/artists/:id" element={<ArtistDetailPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MobileShell>
        </AuthGate>
      </AppProviders>
    </BrowserRouter>
  );
}
