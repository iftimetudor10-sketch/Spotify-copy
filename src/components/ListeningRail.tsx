import { Link } from 'react-router-dom'
import { ListMusic, Pause, Play, Repeat, Repeat1, SkipBack, SkipForward } from 'lucide-react'
import { useAuth } from '../hooks/useAuthContext'
import { useIndexedDb } from '../hooks/useIndexedDb'
import { usePlayer } from '../hooks/usePlayer'
import { formatTime } from '../lib/audio'
import { Artwork } from './Artwork'

export function ListeningRail() {
  const player = usePlayer()
  const { tracks } = useIndexedDb()
  const { group, user } = useAuth()
  const upcoming = player.trackIds
    .map((id, index) => ({ index, track: tracks.find((track) => track.id === id) }))
    .filter((item): item is { index: number; track: NonNullable<typeof item.track> } => item.index > player.currentIndex && Boolean(item.track))
    .slice(0, 3)
  const track = player.currentTrack

  return (
    <aside className="listening-rail">
      <section className="rail-card now-rail-card">
        <div className="rail-heading">
          <h2>Now playing</h2>
          <button className="icon-button" onClick={() => player.setQueueOpen(!player.queueOpen)} aria-label="Toggle queue" aria-expanded={player.queueOpen}><ListMusic size={17} /></button>
        </div>
        {track ? (
          <>
            <Link to="/now-playing" className="rail-art-link" aria-label={`Open now playing: ${track.title}`}>
              <Artwork track={track} className="rail-artwork" />
            </Link>
            <div className="rail-track-meta">
              <div><strong>{track.title}</strong><small>{track.artist} · {track.album}</small></div>
            </div>
            <div className="rail-timeline">
              <input
                aria-label="Playback position"
                type="range"
                min="0"
                max={player.duration || 0}
                value={Math.min(player.currentTime, player.duration || 0)}
                onChange={(event) => player.seek(Number(event.target.value))}
              />
              <div><span>{formatTime(player.currentTime)}</span><span>{formatTime(player.duration)}</span></div>
            </div>
            <div className="rail-transport">
              <button className={`icon-button ${player.shuffle ? 'is-active' : ''}`} onClick={player.toggleShuffle} aria-label="Toggle shuffle" aria-pressed={player.shuffle}><span className="shuffle-symbol">⇄</span></button>
              <button className="icon-button" onClick={player.previous} aria-label="Previous track"><SkipBack size={17} fill="currentColor" /></button>
              <button className="play-button rail-play" onClick={player.toggle} aria-label={player.isPlaying ? 'Pause' : 'Play'}>{player.isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button>
              <button className="icon-button" onClick={() => void player.next()} aria-label="Next track"><SkipForward size={17} fill="currentColor" /></button>
              <button className={`icon-button ${player.repeat !== 'off' ? 'is-active' : ''}`} onClick={player.cycleRepeat} aria-label={`Repeat ${player.repeat}`}>{player.repeat === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}</button>
            </div>
          </>
        ) : (
          <div className="rail-empty">
            <span className="rail-empty-mark"><ListMusic size={25} /></span>
            <p>Pick a song to start listening.</p>
            <Link to="/songs" className="text-link">Browse your library →</Link>
          </div>
        )}
      </section>

      <section className="rail-card">
        <div className="rail-heading"><h2>Up next</h2><button className="text-link" onClick={() => player.setQueueOpen(true)}>Queue</button></div>
        {upcoming.length ? (
          <div className="rail-queue">
            {upcoming.map(({ index, track: nextTrack }) => (
              <button className="rail-queue-item" key={`${nextTrack.id}-${index}`} onClick={() => void player.playAt(index)}>
                <Artwork track={nextTrack} className="rail-queue-artwork" />
                <span><strong>{nextTrack.title}</strong><small>{nextTrack.artist}</small></span>
                <small className="rail-queue-duration">{formatTime(nextTrack.duration)}</small>
              </button>
            ))}
          </div>
        ) : <p className="rail-note">Your queue is clear. Add tracks from your library.</p>}
      </section>

      <section className="rail-card group-rail-card">
        <div className="rail-heading"><h2>Your group</h2><span className="private-mark">{group ? 'PRIVATE' : 'SET UP'}</span></div>
        <div className="rail-group">
          <span className="group-avatar">{group?.name.slice(0, 2).toUpperCase() || 'F'}</span>
          <span><strong>{group?.name || 'No group selected'}</strong><small>{group ? group.role === 'admin' ? 'Group admin' : 'Group member' : 'Create or join a group'}</small></span>
        </div>
        <p className="rail-note">{user?.email || 'Your group library is private to its members.'}</p>
      </section>
    </aside>
  )
}
