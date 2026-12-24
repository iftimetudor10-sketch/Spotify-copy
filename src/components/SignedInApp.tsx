import App from '../App'
import { AuthenticatedApp } from '../hooks/useAuth'
import { useAuth } from '../hooks/useAuthContext'
import { PlayerProvider } from '../hooks/usePlayer'
import { LibraryProvider } from '../hooks/useIndexedDb'

export function SignedInApp() {
  const { user } = useAuth()
  return <AuthenticatedApp><LibraryProvider><PlayerProvider key={user?.id}><App /></PlayerProvider></LibraryProvider></AuthenticatedApp>
}