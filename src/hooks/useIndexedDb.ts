import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth } from './useAuthContext'
import { listPlaylists, listTracks } from '../lib/library'
import type { Playlist, Track } from '../types'

interface LibraryContextValue {
  tracks: Track[]
  playlists: Playlist[]
  loading: boolean
  error: string
  refresh: () => Promise<void>
}

const LibraryContext = createContext<LibraryContextValue | null>(null)

export function notifyLibraryChanged() {
  window.dispatchEvent(new Event('folio:library-change'))
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { group } = useAuth()
  const groupId = group?.id
  const [tracks, setTracks] = useState<Track[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!groupId) {
      setTracks([])
      setPlaylists([])
      setError('')
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const [nextTracks, nextPlaylists] = await Promise.all([
        listTracks(groupId),
        listPlaylists(groupId),
      ])
      setTracks(nextTracks)
      setPlaylists(nextPlaylists)
    } catch (error) {
      console.error('Could not load the group library', error)
      setError(error instanceof Error ? error.message : 'Could not load the group library.')
    } finally {
      setLoading(false)
    }
  }, [groupId])

  useEffect(() => {
    void refresh()
    window.addEventListener('folio:library-change', refresh)
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    window.addEventListener('focus', refreshWhenVisible)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    const interval = window.setInterval(() => void refresh(), 30_000)

    return () => {
      window.removeEventListener('folio:library-change', refresh)
      window.removeEventListener('focus', refreshWhenVisible)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
      window.clearInterval(interval)
    }
  }, [refresh])

  return createElement(LibraryContext.Provider, { value: { tracks, playlists, loading, error, refresh } }, children)
}

export function useIndexedDb() {
  const context = useContext(LibraryContext)
  if (!context) throw new Error('useIndexedDb must be used inside LibraryProvider')
  return context
}