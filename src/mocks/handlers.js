import { delay, http, HttpResponse } from 'msw'
import { API_URL } from '@/lib/api'

const url = (path) => `${API_URL}${path}`

/** 300–1000 ms, as the requirements doc asks, so loading states are visible. */
export const latency = () => delay(300 + Math.random() * 700)

// Endpoints are added per feature in the next phases (requirements doc, section 8.4).
export const handlers = [
  http.get(url('/health'), async () => {
    await latency()
    return HttpResponse.json({ ok: true })
  }),
]
