import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookingsService } from '../../../core/services/bookings.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { Booking } from '../../../core/models/booking.model';

type BookingFilter = 'upcoming' | 'past';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterLink, ConfirmDialogComponent],
  templateUrl: './my-bookings.component.html',
  styleUrl: './my-bookings.component.scss',
})
export class MyBookingsComponent implements OnInit {
  private readonly bookingsService = inject(BookingsService);
  private readonly toast = inject(ToastService);

  readonly bookings = this.bookingsService.bookings;
  readonly loading = this.bookingsService.loading;
  readonly error = this.bookingsService.error;

  readonly filter = signal<BookingFilter>('upcoming');
  readonly cancellingId = signal<string | null>(null);
  readonly cancelBusy = signal(false);

  readonly filteredBookings = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    const filter = this.filter();
    return this.bookings()
      .filter((b) => (filter === 'upcoming' ? b.eventDate >= today : b.eventDate < today))
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  });

  readonly bookingPendingCancellation = computed(() => {
    const id = this.cancellingId();
    return id ? this.bookings().find((b) => b.id === id) ?? null : null;
  });

  ngOnInit(): void {
    this.bookingsService.loadBookings();
  }

  retry(): void {
    this.bookingsService.loadBookings();
  }

  requestCancel(booking: Booking): void {
    this.cancellingId.set(booking.id ?? null);
  }

  dismissCancel(): void {
    this.cancellingId.set(null);
  }

  confirmCancel(): void {
    const id = this.cancellingId();
    if (!id) return;
    this.cancelBusy.set(true);
    this.bookingsService.cancelBooking(id).subscribe({
      next: () => {
        this.cancelBusy.set(false);
        this.cancellingId.set(null);
        this.toast.success('Booking cancelled.');
      },
      error: () => {
        this.cancelBusy.set(false);
        this.toast.error('Could not cancel this booking. Please try again.');
      },
    });
  }
}
