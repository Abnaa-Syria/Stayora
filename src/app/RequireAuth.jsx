import { Navigate, Outlet, useLocation } from 'react-router'
import { signingOut } from '@/features/account/useSignOut'
import { useIsSignedIn } from '@/store/auth'

/** Protected routes send guests to sign in, then back to where they were. */
export function RequireAuth() {
  const signedIn = useIsSignedIn()
  const location = useLocation()
  if (!signedIn && signingOut.active) return null
  if (!signedIn) {
    const redirect = encodeURIComponent(location.pathname + location.search + location.hash)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }
  return <Outlet />
}
