import { create } from 'zustand'

let nextId = 0

/** Short messages at the bottom of the screen (requirements doc, section 6.3: 4 seconds by default). */
export const useToasts = create((set, get) => ({
  toasts: [],
  show: ({ message, action, tone = 'default', duration = 4000 }) => {
    const id = ++nextId
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, action, tone }] }))
    setTimeout(() => get().dismiss(id), duration)
    return id
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** toast({ message, action?: { label, onClick }, tone?: 'default' | 'success' | 'danger', duration? }) */
export const toast = (options) => useToasts.getState().show(options)
