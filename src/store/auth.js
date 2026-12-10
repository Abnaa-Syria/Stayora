import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Signed-in user. Real tokens replace this when the backend exists. */
export const useAuth = create(
  persist(
    (set) => ({
      user: null,
      signIn: (user) => set({ user }),
      updateUser: (patch) => set((s) => ({ user: s.user ? { ...s.user, ...patch } : s.user })),
      signOut: () => set({ user: null }),
    }),
    { name: 'stayora-auth' },
  ),
)

export const useIsSignedIn = () => useAuth((s) => Boolean(s.user))
