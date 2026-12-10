# Stayora

Hotel and stay booking platform (frontend). React + Vite, Arabic (RTL) and English.

Requirements document: see the Stayora requirements doc shared with the team.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests (Vitest)
npm run build    # production build
npm run lint     # oxlint
```

Open any page in Arabic with `?lang=ar`.

## Stack

React Router · TanStack Query · Zustand · react-i18next · Tailwind CSS · React Hook Form + Zod · MSW (mock API) · Vitest · Playwright

## Structure

```
src/
  app/          router, layouts, route guards
  pages/        one page per route
  components/   ui/ (Button, Dropdown…), layout/ (Header, Footer), brand/
  lib/          config, api, format (money/dates), pricing
  store/        preferences (language, currency), auth
  i18n/         en.json, ar.json
  mocks/        MSW handlers and mock data
  styles/       design tokens (from Figma) and global CSS
```

## API

The app talks to `/api` served by MSW in the browser. To use a real backend, copy `.env.example` to `.env`
and set `VITE_API_URL` and `VITE_USE_MOCKS=false`.

Business settings (tax rate, member discount, currencies, contact details) live in `src/lib/config.js`.
