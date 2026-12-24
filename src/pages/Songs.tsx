import { ArrowDownWideNarrow, ListPlus, Music2, Play, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SongList } from '../components/SongList'
import { SearchBar } from '../components/SearchBar'
import { useToast } from '../components/Toast'
import { LibraryLoadError } from '../components/LibraryLoadError'
import { notifyLibraryChanged, useIndexedDb } from '../hooks/useIndexedDb'
import { usePlayer } from '../hooks/usePlayer'
import { useAuth } from '../hooks/useAuthContext'
import { createPlaylist, deleteTrack as deleteGroupTrack, setPlaylistTracks } from '../lib/library'
import type { Track } from '../types'

export function Songs() {
  const { tracks, playlists, error, refresh } = useIndexedDb()
  const player = usePlayer()
  const toast = useToast()
  const { group, user } = useAuth()
  const manageablePlaylists = playlists.filter((playlist) => group?.role === 'admin' || playlist.createdBy === user?.id)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recent')
  const [selected, setSelected] = useState<string[]>([])
  const [playlistId, setPlaylistId] = useState('')
  const shownTracks = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return [...tracks].filter((track) => `${track.title} ${track.artist} ${track.album} ${track.genre ?? ''}`.toLowerCase().includes(normalized)).sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title)
      if (sort === 'artist') return a.artist.localeCompare(b.artist)
      if (sort === 'album') return a.album.localeCompare(b.album)
      return b.createdAt - a.createdAt
    })
  }, [query, sort, tracks])
  const toggleSelection = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const playTrack = (track: Track) => void player.playTrack(track.id, [track.id, ...tracks.filter((item) => item.id !== track.id).map((item) => item.id)])
  const deleteTrack = async (track: Track) => {
    if (!group || !user || !window.confirm(`Delete “${track.title}” from the group library?`)) return
    try {
      const warning = await deleteGroupTrack(group.id, track.id)
      player.forgetTrack(track.id)
      setSelected((current) => current.filter((id) => id !== track.id))
      notifyLibraryChanged()
      toast(warning ?? `Deleted ${track.title}`, Boolean(warning))
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not delete the track.', true)
    }
  }
  const addSelected = async () => {
    if (!selected.length) return
    try {
      if (!playlistId) {
        const name = window.prompt('Name your new playlist')?.trim()
        if (!name) return
        if (!group || !user) return
        await createPlaylist(group.id, user.id, name, selected)
        window.dispatchEvent(new Event('folio:library-change'))
        toast(`Added ${selected.length} tracks to ${name}`)
      } else {
        const playlist = playlists.find((item) => item.id === playlistId)
        if (!playlist) return
        const additions = selected.filter((id) => !playlist.trackIds.includes(id))
        if (!group) return
        await setPlaylistTracks(group.id, playlistId, [...playlist.trackIds, ...additions])
        window.dispatchEvent(new Event('folio:library-change'))
        toast(`Added ${additions.length} tracks to ${playlist.name}`)
      }
      setSelected([])
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not add the selected tracks to the playlist.', true)
    }
  }
  return <section className="page">
    <div className="page-kicker"><span className="kicker-line" /> THE ARCHIVE</div>
    {error && <LibraryLoadError message={error} onRetry={() => void refresh()} />}
    <div className="songs-hero"><div className="hero-disc"><Music2 size={27} /></div><div><p className="eyebrow">YOUR LIBRARY</p><h1>All songs<span className="heading-period">.</span></h1><p className="page-intro">{tracks.length} track{tracks.length === 1 ? '' : 's'}, all yours.</p></div><button className="button button-accent hero-play" disabled={!tracks.length} onClick={() => shownTracks[0] && playTrack(shownTracks[0])}><Play size={17} fill="currentColor" /> Play all</button></div>
    <div className="library-toolbar"><SearchBar value={query} onChange={setQuery} /><label className="sort-select"><ArrowDownWideNarrow size={16} /><span className="sr-only">Sort songs</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Recently added</option><option value="title">Title</option><option value="artist">Artist</option><option value="album">Album</option></select></label></div>
    {selected.length > 0 && <div className="selection-toolbar"><span>{selected.length} selected</span><button className="button button-dark" onClick={() => { player.enqueue(selected); toast(`Added ${selected.length} tracks to queue`) }}><ListPlus size={16} /> Add to queue</button><select aria-label="Choose playlist" value={playlistId} onChange={(event) => setPlaylistId(event.target.value)}><option value="">New playlist…</option>{manageablePlaylists.map((playlist) => <option key={playlist.id} value={playlist.id}>{playlist.name}</option>)}</select><button className="button button-outline" onClick={() => void addSelected()}><Plus size={16} /> Add to playlist</button></div>}
    {!tracks.length ? <div className="empty-state"><div className="empty-orbit"><Music2 size={28} /></div><h2>Your group library begins here</h2><p>Upload MP3s and everyone in your group can play them.</p><button className="button button-accent" onClick={() => navigate('/upload')}>Import your music</button></div> : <SongList tracks={shownTracks} selected={selected} onSelect={toggleSelection} onPlay={playTrack} onQueue={(track) => { player.enqueue([track.id]); toast(`Added ${track.title} to queue`) }} onPlayNext={(track) => { player.playNext(track.id); toast(`${track.title} will play next`) }} onDelete={(track) => void deleteTrack(track)} canDelete={(track) => group?.role === 'admin' || track.uploaderId === user?.id} activeId={player.currentTrack?.id} />}
  </section>
}