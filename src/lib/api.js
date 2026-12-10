import { useAuth } from '@/store/auth'

// One switch between the mock API (MSW) and the real backend:
// set VITE_API_URL to the backend address and VITE_USE_MOCKS=false.
export const API_URL = import.meta.env.VITE_API_URL ?? '/api'
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

function headersFor(body) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  const token = useAuth.getState().token
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

/** JSON fetch with query params; throws ApiError on non-2xx responses. */
export async function api(path, { method = 'GET', params, body, signal } = {}) {
  const url = new URL(`${API_URL}${path}`, window.location.origin)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') continue
      if (Array.isArray(value)) value.forEach((v) => url.searchParams.append(key, v))
      else url.searchParams.set(key, value)
    }
  }

  const res = await fetch(url, {
    method,
    signal,
    headers: headersFor(body),
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.message ?? res.statusText, data)
  return data
}
