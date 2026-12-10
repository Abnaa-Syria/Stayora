import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const EMPTY = {}

/**
 * Add-ons chosen for the booking in progress, kept for the browser tab (sessionStorage).
 * `key` names the booking (hotel, room, dates, guests); choices made for another booking are ignored.
 * addOns: { [id]: { quantity?, details? } }
 */
export const useBookingDraft = create(
  persist(
    (set) => ({
      key: '',
      addOns: EMPTY,
      setAddOn: (key, id, value) => set((s) => ({ key, addOns: { ...(s.key === key ? s.addOns : EMPTY), [id]: value } })),
      removeAddOn: (key, id) =>
        set((s) => {
          if (s.key !== key) return { key, addOns: EMPTY }
          const { [id]: _removed, ...rest } = s.addOns
          return { addOns: rest }
        }),
      clear: () => set({ key: '', addOns: EMPTY }),
    }),
    { name: 'stayora-booking-draft', storage: createJSONStorage(() => sessionStorage) },
  ),
)

export const useDraftAddOns = (key) => useBookingDraft((s) => (s.key === key ? s.addOns : EMPTY))
