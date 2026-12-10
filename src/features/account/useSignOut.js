import { useNavigate } from 'react-router'
import { useAuth } from '@/store/auth'

/** True while a deliberate sign-out leaves a protected page (read by RequireAuth). */
export const signingOut = { active: false }

/**
 * Signs out and goes home. Without the flag, the protected page still on screen
 * would send the user to /login before the navigation to home commits.
 */
export function useSignOut() {
  const navigate = useNavigate()
  const signOut = useAuth((s) => s.signOut)
  return async (afterSignOut) => {
    signingOut.active = true
    signOut()
    afterSignOut?.()
    try {
      await navigate('/', { replace: true })
    } finally {
      signingOut.active = false
    }
  }
}
