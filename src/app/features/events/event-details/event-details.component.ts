import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventsService } from '../../../core/services/events.service';
import { EventItem } from '../../../core/models/event.model';

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './event-details.component.html',
  styleUrl: './event-details.component.scss',
})
export class EventDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly eventsService = inject(EventsService);

  readonly event = signal<EventItem | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Event not found.');
      this.loading.set(false);
      return;
    }
    this.fetch(id);
  }

  fetch(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.eventsService.getEvent(id).subscribe({
      next: (event) => {
        this.event.set(event);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load this event. It may no longer be available.');
        this.loading.set(false);
      },
    });
  }

  isFavorite(id: string): boolean {
    return this.eventsService.isFavorite(id);
  }

  toggleFavorite(id: string): void {
    this.eventsService.toggleFavorite(id);
  }
}
