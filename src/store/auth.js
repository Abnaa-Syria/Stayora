import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Signed-in user and their API token. */
export const useAuth = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      signIn: (user, token) => set({ user, token }),
      updateUser: (patch) => set((s) => ({ user: s.user ? { ...s.user, ...patch } : s.user })),
      signOut: () => set({ user: null, token: null }),
    }),
    {
      name: 'stayora-auth',
      version: 1,
      // Version 0 kept no token; the mock token is derived from the user id.
      migrate: (state) => ({ ...state, token: state?.user ? `mock-${state.user.id}` : null }),
    },
  ),
)

export const useIsSignedIn = () => useAuth((s) => Boolean(s.user))
