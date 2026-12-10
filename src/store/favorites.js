import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Saved hotel ids. Kept on the device until the favorites API exists. */
export const useFavorites = create(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
    }),
    { name: 'stayora-favorites' },
  ),
)
