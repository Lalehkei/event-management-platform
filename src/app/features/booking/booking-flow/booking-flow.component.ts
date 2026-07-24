import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventsService } from '../../../core/services/events.service';
import { BookingsService } from '../../../core/services/bookings.service';
import { ToastService } from '../../../core/services/toast.service';
import { EventItem, TicketType } from '../../../core/models/event.model';
import { Booking } from '../../../core/models/booking.model';
import { CURRENT_USER_ID } from '../../../core/services/current-user';

const PHONE_PATTERN = /^[0-9+()\-\s]{7,15}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-booking-flow',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, FormsModule],
  templateUrl: './booking-flow.component.html',
  styleUrl: './booking-flow.component.scss',
})
export class BookingFlowComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly eventsService = inject(EventsService);
  private readonly bookingsService = inject(BookingsService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loadingEvent = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly event = signal<EventItem | null>(null);

  readonly currentStep = signal<1 | 2 | 3>(1);
  readonly quantities = signal<Partial<Record<string, number>>>({});

  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);
  readonly confirmedBooking = signal<Booking | null>(null);

  attendeesForm: FormGroup = this.fb.group({ attendees: this.fb.array([]) });

  readonly selectedTickets = computed(() => {
    const event = this.event();
    const qty = this.quantities();
    if (!event) return [] as { ticket: TicketType; quantity: number }[];
    return event.ticketTypes
      .map((ticket) => ({ ticket, quantity: qty[ticket.id] ?? 0 }))
      .filter((entry) => entry.quantity > 0);
  });

  readonly totalTickets = computed(() =>
    this.selectedTickets().reduce((sum, e) => sum + e.quantity, 0)
  );

  readonly totalAmount = computed(() =>
    this.selectedTickets().reduce((sum, e) => sum + e.quantity * e.ticket.price, 0)
  );

  readonly step1Valid = computed(() => this.totalTickets() > 0);

  get attendees(): FormArray {
    return this.attendeesForm.get('attendees') as FormArray;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loadError.set('Event not found.');
      this.loadingEvent.set(false);
      return;
    }
    this.eventsService.getEvent(id).subscribe({
      next: (event) => {
        this.event.set(event);
        const initial: Record<string, number> = {};
        event.ticketTypes.forEach((t) => (initial[t.id] = 0));
        this.quantities.set(initial);
        this.loadingEvent.set(false);
      },
      error: () => {
        this.loadError.set('Could not load this event.');
        this.loadingEvent.set(false);
      },
    });
  }

  updateQuantity(ticket: TicketType, delta: number): void {
    this.quantities.update((current) => {
      const next = { ...current };
      const value = (next[ticket.id] ?? 0) + delta;
      next[ticket.id] = Math.max(0, Math.min(ticket.available, value));
      return next;
    });
  }

  setQuantity(ticket: TicketType, value: number): void {
    const clamped = Math.max(0, Math.min(ticket.available, Math.floor(value) || 0));
    this.quantities.update((current) => ({ ...current, [ticket.id]: clamped }));
  }

  goToStep2(): void {
    if (!this.step1Valid()) return;
    this.buildAttendeeForm();
    this.currentStep.set(2);
  }

  backToStep1(): void {
    this.currentStep.set(1);
  }

  backToStep2(): void {
    this.currentStep.set(2);
  }

  private buildAttendeeForm(): void {
    const existing = this.attendees.value as { name: string; email: string; phone: string }[];
    const total = this.totalTickets();
    const groups = Array.from({ length: total }, (_, i) =>
      this.fb.group({
        name: [existing[i]?.name ?? '', [Validators.required, Validators.minLength(2)]],
        email: [existing[i]?.email ?? '', [Validators.required, Validators.pattern(EMAIL_PATTERN)]],
        phone: [existing[i]?.phone ?? '', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
      })
    );
    this.attendeesForm.setControl('attendees', this.fb.array(groups));
  }

  attendeeLabel(index: number): string {
    let remaining = index;
    for (const { ticket, quantity } of this.selectedTickets()) {
      if (remaining < quantity) {
        return ticket.name;
      }
      remaining -= quantity;
    }
    return 'Ticket';
  }

  confirmBooking(): void {
    if (this.attendeesForm.invalid) {
      this.attendeesForm.markAllAsTouched();
      return;
    }
    const event = this.event();
    if (!event) return;

    this.submitting.set(true);
    this.submitError.set(null);

    const booking: Booking = {
      userId: CURRENT_USER_ID,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      tickets: this.selectedTickets().map((e) => ({
        type: e.ticket.name,
        quantity: e.quantity,
        price: e.ticket.price,
      })),
      attendees: this.attendees.value,
      totalAmount: this.totalAmount(),
      status: 'confirmed',
      bookingDate: new Date().toISOString().slice(0, 10),
      referenceNumber: this.bookingsService.generateReferenceNumber(),
    };

    this.bookingsService.createBooking(booking).subscribe({
      next: (created) => {
        this.confirmedBooking.set(created);
        this.currentStep.set(3);
        this.submitting.set(false);
        this.toast.success('Booking confirmed!');
      },
      error: () => {
        this.submitError.set('Something went wrong while confirming your booking. Please try again.');
        this.submitting.set(false);
      },
    });
  }

  goToMyBookings(): void {
    this.router.navigate(['/bookings']);
  }
}
