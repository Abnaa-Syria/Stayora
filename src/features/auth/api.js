import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'

export const useSendOtp = () => useMutation({ mutationFn: (body) => api('/auth/otp', { method: 'POST', body }) })
export const useVerifyOtp = () => useMutation({ mutationFn: (body) => api('/auth/verify', { method: 'POST', body }) })

/** Only same-site paths are allowed as a post-login destination. */
export function safeRedirect(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}
