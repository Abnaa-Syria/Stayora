import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function useAddOns(hotelId) {
  return useQuery({
    queryKey: ['hotel', hotelId, 'add-ons'],
    queryFn: ({ signal }) => api(`/hotels/${hotelId}/add-ons`, { signal }),
    enabled: Boolean(hotelId),
    staleTime: 10 * 60_000,
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body) => api('/bookings', { method: 'POST', body }),
    onSuccess: (booking) => {
      queryClient.setQueryData(['booking', booking.id], booking)
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
    },
  })
}

export function useBooking(id) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: ({ signal }) => api(`/bookings/${id}`, { signal }),
    retry: (count, error) => error?.status !== 404 && count < 1,
  })
}

export function useBookings() {
  return useQuery({ queryKey: ['bookings'], queryFn: ({ signal }) => api('/bookings', { signal }) })
}

export function useCancelBooking(id) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (reason) => api(`/bookings/${id}/cancel`, { method: 'POST', body: { reason } }),
    onSuccess: (booking) => {
      queryClient.setQueryData(['booking', id], booking)
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
    },
  })
}
