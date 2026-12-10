import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function useDestinations(category) {
  return useQuery({
    queryKey: ['destinations', category ?? 'all'],
    queryFn: ({ signal }) => api('/destinations', { params: { category }, signal }),
    placeholderData: keepPreviousData,
  })
}

/** `params`: destination, q, category, tag, stars, minPrice, maxPrice, sort, page, pageSize. */
export function useHotels(params) {
  return useQuery({
    queryKey: ['hotels', params],
    queryFn: ({ signal }) => api('/hotels', { params, signal }),
    placeholderData: keepPreviousData,
  })
}

export function useSuggestions(q, enabled) {
  return useQuery({
    queryKey: ['suggest', q],
    queryFn: ({ signal }) => api('/search/suggest', { params: { q }, signal }),
    enabled,
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  })
}

export function useTestimonials() {
  return useQuery({
    queryKey: ['testimonials'],
    queryFn: ({ signal }) => api('/testimonials', { signal }),
    staleTime: Infinity,
  })
}

export function useHotel(id) {
  return useQuery({
    queryKey: ['hotel', id],
    queryFn: ({ signal }) => api(`/hotels/${id}`, { signal }),
    enabled: Boolean(id),
    retry: (count, error) => error?.status !== 404 && count < 1,
  })
}

export function useSimilarHotels(id) {
  return useQuery({
    queryKey: ['hotel', id, 'similar'],
    queryFn: ({ signal }) => api(`/hotels/${id}/similar`, { signal }),
  })
}

/** Cards for saved hotels, in the order given. */
export function useHotelsByIds(ids) {
  return useQuery({
    queryKey: ['hotels', 'lookup', ids],
    queryFn: ({ signal }) => api('/hotels/lookup', { params: { ids }, signal }),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
  })
}
