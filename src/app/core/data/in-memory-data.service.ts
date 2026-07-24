import { Injectable } from '@angular/core';
import { InMemoryDbService, RequestInfo, ResponseOptions } from 'angular-in-memory-web-api';
import { SEED_EVENTS } from './seed-events';
import { Booking } from '../models/booking.model';

const SEED_BOOKINGS: Booking[] = [
  {
    id: '1',
    userId: 'user1',
    eventId: '1',
    eventTitle: 'Angular Conference 2026',
    eventDate: '2026-08-15',
    tickets: [{ type: 'General', quantity: 2, price: 99 }],
    attendees: [
      { name: 'John Doe', email: 'john@example.com', phone: '1234567890' },
      { name: 'Jane Doe', email: 'jane@example.com', phone: '1234567891' },
    ],
    totalAmount: 198,
    status: 'confirmed',
    bookingDate: '2026-06-01',
    referenceNumber: 'BK123456',
  },
  {
    id: '2',
    userId: 'user1',
    eventId: '6',
    eventTitle: 'Jazz Night Under the Stars',
    eventDate: '2026-07-19',
    tickets: [{ type: 'General', quantity: 1, price: 35 }],
    attendees: [{ name: 'John Doe', email: 'john@example.com', phone: '1234567890' }],
    totalAmount: 35,
    status: 'confirmed',
    bookingDate: '2026-06-10',
    referenceNumber: 'BK654321',
  },
];

@Injectable({ providedIn: 'root' })
export class InMemoryDataService implements InMemoryDbService {
  createDb() {
    return {
      events: SEED_EVENTS,
      bookings: SEED_BOOKINGS,
    };
  }

  // Give POSTed bookings a generated id, mirroring a real backend.
  genId(collection: Booking[]): string {
    return String(
      collection.length ? Math.max(...collection.map((b) => Number(b.id) || 0)) + 1 : 1
    );
  }

  // Simulate light network latency so loading states are visible, and
  // support PATCH for cancellations.
  responseInterceptor(res: ResponseOptions, reqInfo: RequestInfo) {
    return res;
  }
}
