import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';
import { Booking } from '../models/booking.model';
import { CURRENT_USER_ID } from './current-user';

@Injectable({ providedIn: 'root' })
export class BookingsService {
  private readonly http = inject(HttpClient);

  private readonly _bookings = signal<Booking[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly bookings = this._bookings.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  loadBookings(): void {
    this._loading.set(true);
    this._error.set(null);
    this.http
      .get<Booking[]>(`/api/bookings?userId=${CURRENT_USER_ID}`)
      .pipe(
        tap((bookings) => this._bookings.set(bookings)),
        catchError(() => {
          this._error.set('Could not load your bookings. Please try again.');
          return of([] as Booking[]);
        }),
        finalize(() => this._loading.set(false))
      )
      .subscribe();
  }

  createBooking(booking: Booking) {
    return this.http.post<Booking>('/api/bookings', booking).pipe(
      tap((created) => this._bookings.update((list) => [...list, created]))
    );
  }

  cancelBooking(id: string) {
    return this.http.patch<Booking>(`/api/bookings/${id}`, { status: 'cancelled' }).pipe(
      tap(() =>
        this._bookings.update((list) =>
          list.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
        )
      )
    );
  }

  generateReferenceNumber(): string {
    return 'BK' + Math.floor(100000 + Math.random() * 900000);
  }
}
