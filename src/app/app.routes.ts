import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'events', pathMatch: 'full' },
  {
    path: 'events',
    loadComponent: () =>
      import('./features/events/events-list/events-list.component').then(
        (m) => m.EventsListComponent
      ),
    title: 'Browse Events',
  },
  {
    path: 'events/:id',
    loadComponent: () =>
      import('./features/events/event-details/event-details.component').then(
        (m) => m.EventDetailsComponent
      ),
    title: 'Event Details',
  },
  {
    path: 'events/:id/book',
    loadComponent: () =>
      import('./features/booking/booking-flow/booking-flow.component').then(
        (m) => m.BookingFlowComponent
      ),
    title: 'Book Tickets',
  },
  {
    path: 'bookings',
    loadComponent: () =>
      import('./features/bookings/my-bookings/my-bookings.component').then(
        (m) => m.MyBookingsComponent
      ),
    title: 'My Bookings',
  },
  { path: '**', redirectTo: 'events' },
];
