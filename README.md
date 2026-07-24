# EventHub — Event Management Platform

An Angular app for browsing events, booking tickets, and managing bookings — built with standalone components and Signals.

**Live demo:** _add your Vercel URL here after deploying_
**Repo:** _add your GitHub URL here_

## Tech stack

- **Angular 18** — standalone components (no NgModules), Angular Signals for state, the new built-in control-flow syntax (`@if` / `@for`)
- **Build tooling** — Angular CLI's default `application` builder, which compiles with **esbuild** and serves with **Vite** out of the box (no manual Vite setup required)
- **Reactive Forms** for the multi-step booking flow, with `FormArray` for dynamic attendee fields
- **angular-in-memory-web-api** as the mock backend — it implements the exact REST contract described in the project brief (`GET /events`, `GET /events/:id`, `GET /bookings?userId=`, `POST /bookings`, `PATCH /bookings/:id`) entirely in the browser, so the same build works locally and once deployed as a static site with zero backend to host or configure

## Features

- **Events listing** — card grid, search by title, filters (category / date / price), sort (date / price), favorite toggle (persisted in `localStorage`)
- **Event details** — full description, ticket types & pricing, Book Tickets CTA
- **Booking flow** — 3-step wizard (select tickets → attendee details → confirmation) with a progress indicator, back navigation, real-time price calculation, form validation, and a generated booking reference number
- **My Bookings** — upcoming/past filter, cancellation with a confirmation dialog
- **Theme toggle** — light/dark mode, persisted in `localStorage`, applied app-wide via a `data-theme` attribute
- **UX** — loading spinners, error states with retry, empty states, toast notifications, responsive layout, active-route highlighting via `routerLinkActive`

## Getting started

```bash
npm install
npm start
```

The app runs at `http://localhost:4200`. There's no separate backend to start — the mock API is baked into the Angular app itself.

To build for production:

```bash
npm run build
```

Output goes to `dist/event-management-platform`.

## Demo data

All data is seeded in `src/app/core/data/seed-events.ts` and `in-memory-data.service.ts`. There's no login — every visitor acts as a single demo user (`user1`, see `src/app/core/services/current-user.ts`), matching the sample data structure from the project brief.

## Project structure

```
src/app/
  core/
    models/       # EventItem, Booking, TicketType, etc.
    services/      # EventsService, BookingsService, ThemeService, ToastService
    data/          # In-memory mock API + seed data
  layout/
    header/        # Nav bar, theme toggle
    toast/          # Toast notification host
  shared/
    confirm-dialog/ # Reusable confirmation modal
  features/
    events/         # Events list, event card, event details
    booking/         # 3-step booking flow
    bookings/        # My Bookings page
```

## Deploying to Vercel

1. Push this project to a GitHub repo (see below).
2. Go to [vercel.com/new](https://vercel.com/new), import the GitHub repo.
3. Vercel auto-detects Angular — leave the default build command (`ng build`) and output directory (`dist/event-management-platform/browser`). Deploy.
4. Every push to `main` will redeploy automatically.

## Pushing to GitHub

```bash
cd event-management-platform
git init
git add .
git commit -m "Initial commit: Event Management Platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
