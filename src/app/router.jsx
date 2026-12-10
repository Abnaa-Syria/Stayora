import { createBrowserRouter } from 'react-router'
import { MainLayout } from './layouts/MainLayout'
import { AuthLayout } from './layouts/AuthLayout'
import { RequireAuth } from './RequireAuth'
import PlaceholderPage from '@/pages/PlaceholderPage'
import NotFoundPage from '@/pages/NotFoundPage'

// Site map from the requirements doc, section 2. `handle.title` is a translation key;
// `handle.header: 'transparent'` puts the header over a hero photo.
// Each phase swaps a PlaceholderPage for a lazy-loaded page:
//   lazy: { Component: async () => (await import('@/pages/HomePage')).default }
const page = (path, title, extra = {}) => ({ path, Component: PlaceholderPage, handle: { title }, ...extra })

// A hero page: the header sits over its photo.
const heroPage = (path, title, load) => ({
  path,
  handle: { title, header: 'transparent' },
  lazy: { Component: async () => (await load()).default },
})

// A lazy page under the main header.
const lazyPage = (path, title, load) => ({
  path,
  handle: { title },
  lazy: { Component: async () => (await load()).default },
})

export const router = createBrowserRouter([
  {
    Component: MainLayout,
    HydrateFallback: () => null,
    children: [
      heroPage('/', 'pages.home', () => import('@/pages/HomePage')),
      heroPage('/destinations', 'pages.destinations', () => import('@/pages/DestinationsPage')),
      heroPage('/hotels', 'pages.hotels', () => import('@/pages/HotelsPage')),
      {
        path: '/hotels/:hotelId',
        handle: { title: 'pages.hotelDetails', dynamicTitle: true },
        lazy: { Component: async () => (await import('@/pages/HotelDetailsPage')).default },
      },
      page('/offers', 'pages.offers'),
      page('/about', 'pages.about'),
      page('/contact', 'pages.contact'),
      page('/terms', 'pages.terms'),
      page('/privacy', 'pages.privacy'),
      {
        Component: RequireAuth,
        children: [
          lazyPage('/booking/add-ons', 'pages.addOns', () => import('@/pages/booking/AddOnsPage')),
          lazyPage('/booking/checkout', 'pages.checkout', () => import('@/pages/booking/CheckoutPage')),
          lazyPage('/booking/confirmation/:bookingId', 'pages.confirmation', () => import('@/pages/booking/ConfirmationPage')),
          page('/account/bookings', 'pages.bookings'),
          page('/account/bookings/:bookingId', 'pages.bookingDetails'),
          page('/account/favorites', 'pages.favorites'),
          page('/account/profile', 'pages.profile'),
        ],
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
  {
    Component: AuthLayout,
    HydrateFallback: () => null,
    children: [
      { path: '/login', handle: { title: 'pages.login' }, lazy: { Component: async () => (await import('@/pages/auth/LoginPage')).default } },
      { path: '/register', handle: { title: 'pages.register' }, lazy: { Component: async () => (await import('@/pages/auth/RegisterPage')).default } },
      { path: '/verify', handle: { title: 'pages.verify' }, lazy: { Component: async () => (await import('@/pages/auth/VerifyPage')).default } },
    ],
  },
])
