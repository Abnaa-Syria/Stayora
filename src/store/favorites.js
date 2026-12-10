import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Saved hotel ids. Kept on the device until the favorites API exists. */
export const useFavorites = create(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
      // Undo of a removal: puts the id back where it was.
      restore: (id, index) =>
        set((s) => (s.ids.includes(id) ? s : { ids: [...s.ids.slice(0, index), id, ...s.ids.slice(index)] })),
    }),
    { name: 'stayora-favorites' },
  ),
)
