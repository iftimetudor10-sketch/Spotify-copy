import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PlayerBar } from './components/PlayerBar'
import { QueueDrawer } from './components/QueueDrawer'
import { ToastProvider } from './components/Toast'
import { TopBar } from './components/TopBar'
import { ListeningRail } from './components/ListeningRail'
import { useAuth } from './hooks/useAuthContext'
import { NowPlaying } from './pages/NowPlaying'
import { PlaylistDetail } from './pages/PlaylistDetail'
import { Playlists } from './pages/Playlists'
import { Songs } from './pages/Songs'
import { Upload } from './pages/Upload'

export default function App() {
  const location = useLocation()
  const { group, user } = useAuth()
  const pageName = location.pathname.startsWith('/playlists/')
    ? 'Playlist'
    : location.pathname === '/playlists'
      ? 'Playlists'
      : location.pathname === '/upload'
        ? 'Import music'
        : location.pathname === '/now-playing'
          ? 'Now playing'
          : 'All songs'

  return (
    <ToastProvider>
      <div className="app-shell">
        <TopBar />
        <div className="app-workspace">
          <main className="main-content">
            <header className="workspace-header">
              <div className="workspace-crumb"><span>YOUR LIBRARY</span><span className="crumb-divider">/</span><strong>{pageName}</strong></div>
              <div className="workspace-account">
                {group && <span className="workspace-group">{group.name}</span>}
                <span className="profile-avatar">{user?.email?.slice(0, 1).toUpperCase() || 'F'}</span>
                <span className="workspace-email">{user?.email}</span>
              </div>
            </header>
            <Routes>
              <Route path="/" element={<Navigate to="/songs" replace />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/songs" element={<Songs />} />
              <Route path="/playlists" element={<Playlists />} />
              <Route path="/playlists/:id" element={<PlaylistDetail />} />
              <Route path="/now-playing" element={<NowPlaying />} />
              <Route path="*" element={<Navigate to="/songs" replace />} />
            </Routes>
          </main>
          <ListeningRail />
        </div>
        <QueueDrawer />
        <PlayerBar />
      </div>
    </ToastProvider>
  )
}