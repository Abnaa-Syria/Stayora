import { createBrowserRouter } from 'react-router'
import { MainLayout } from './layouts/MainLayout'
import { AuthLayout } from './layouts/AuthLayout'
import { AccountLayout } from './layouts/AccountLayout'
import { RequireAuth } from './RequireAuth'
import { RouteError } from './RouteError'
import NotFoundPage from '@/pages/NotFoundPage'

// Site map from the requirements doc, section 2. `handle.title` is a translation key;
// `handle.header: 'transparent'` puts the header over a hero photo.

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

const loadLegal = () => import('@/pages/static/LegalPage')

export const router = createBrowserRouter([
  {
    Component: MainLayout,
    HydrateFallback: () => null,
    children: [
      {
        // Errors render inside the layout, so the header and footer stay.
        ErrorBoundary: RouteError,
        children: [
          heroPage('/', 'pages.home', () => import('@/pages/HomePage')),
          heroPage('/destinations', 'pages.destinations', () => import('@/pages/DestinationsPage')),
          heroPage('/hotels', 'pages.hotels', () => import('@/pages/HotelsPage')),
          {
            path: '/hotels/:hotelId',
            handle: { title: 'pages.hotelDetails', dynamicTitle: true },
            lazy: { Component: async () => (await import('@/pages/HotelDetailsPage')).default },
          },
          heroPage('/offers', 'pages.offers', () => import('@/pages/static/OffersPage')),
          heroPage('/about', 'pages.about', () => import('@/pages/static/AboutPage')),
          lazyPage('/contact', 'pages.contact', () => import('@/pages/static/ContactPage')),
          { ...lazyPage('/terms', 'pages.terms', loadLegal), handle: { title: 'pages.terms', legal: 'terms' } },
          { ...lazyPage('/privacy', 'pages.privacy', loadLegal), handle: { title: 'pages.privacy', legal: 'privacy' } },
          {
            Component: RequireAuth,
            children: [
              lazyPage('/booking/add-ons', 'pages.addOns', () => import('@/pages/booking/AddOnsPage')),
              lazyPage('/booking/checkout', 'pages.checkout', () => import('@/pages/booking/CheckoutPage')),
              lazyPage('/booking/confirmation/:bookingId', 'pages.confirmation', () => import('@/pages/booking/ConfirmationPage')),
              lazyPage('/account/bookings/:bookingId', 'pages.bookingDetails', () => import('@/pages/account/BookingDetailsPage')),
              {
                Component: AccountLayout,
                children: [
                  lazyPage('/account/bookings', 'pages.bookings', () => import('@/pages/account/BookingsPage')),
                  lazyPage('/account/favorites', 'pages.favorites', () => import('@/pages/account/FavoritesPage')),
                  lazyPage('/account/profile', 'pages.profile', () => import('@/pages/account/ProfilePage')),
                ],
              },
            ],
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
  {
    Component: AuthLayout,
    HydrateFallback: () => null,
    children: [
      {
        path: '/login',
        handle: { title: 'pages.login' },
        lazy: { Component: async () => (await import('@/pages/auth/LoginPage')).default },
      },
      {
        path: '/register',
        handle: { title: 'pages.register' },
        lazy: { Component: async () => (await import('@/pages/auth/RegisterPage')).default },
      },
      {
        path: '/verify',
        handle: { title: 'pages.verify' },
        lazy: { Component: async () => (await import('@/pages/auth/VerifyPage')).default },
      },
    ],
  },
])
