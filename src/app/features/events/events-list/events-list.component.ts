import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventsService } from '../../../core/services/events.service';
import { EventCardComponent } from '../event-card/event-card.component';
import { DateFilter, PriceFilter, SortOption } from '../../../core/models/event.model';

@Component({
  selector: 'app-events-list',
  standalone: true,
  imports: [CommonModule, FormsModule, EventCardComponent],
  templateUrl: './events-list.component.html',
  styleUrl: './events-list.component.scss',
})
export class EventsListComponent implements OnInit {
  private readonly eventsService = inject(EventsService);

  readonly events = this.eventsService.events;
  readonly loading = this.eventsService.loading;
  readonly error = this.eventsService.error;
  readonly categories = this.eventsService.categories;

  readonly searchTerm = signal('');
  readonly categoryFilter = signal('all');
  readonly dateFilter = signal<DateFilter>('all');
  readonly priceFilter = signal<PriceFilter>('all');
  readonly sortOption = signal<SortOption>('date-asc');
  readonly favoritesOnly = signal(false);

  readonly filteredEvents = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const category = this.categoryFilter();
    const date = this.dateFilter();
    const price = this.priceFilter();
    const sort = this.sortOption();
    const favOnly = this.favoritesOnly();

    let result = this.events();

    if (term) {
      result = result.filter((e) => e.title.toLowerCase().includes(term));
    }
    if (category !== 'all') {
      result = result.filter((e) => e.category === category);
    }
    if (date !== 'all') {
      result = result.filter((e) => this.matchesDateFilter(e.date, date));
    }
    if (price !== 'all') {
      result = result.filter((e) => this.matchesPriceFilter(e, price));
    }
    if (favOnly) {
      result = result.filter((e) => this.eventsService.isFavorite(e.id));
    }

    return [...result].sort((a, b) => {
      switch (sort) {
        case 'date-asc':
          return a.date.localeCompare(b.date);
        case 'date-desc':
          return b.date.localeCompare(a.date);
        case 'price-asc':
          return this.lowestPrice(a) - this.lowestPrice(b);
        case 'price-desc':
          return this.lowestPrice(b) - this.lowestPrice(a);
      }
    });
  });

  ngOnInit(): void {
    this.eventsService.loadEvents();
  }

  onToggleFavorite(id: string): void {
    this.eventsService.toggleFavorite(id);
  }

  isFavorite(id: string): boolean {
    return this.eventsService.isFavorite(id);
  }

  retry(): void {
    this.eventsService.loadEvents();
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.categoryFilter.set('all');
    this.dateFilter.set('all');
    this.priceFilter.set('all');
    this.favoritesOnly.set(false);
  }

  private lowestPrice(event: { ticketTypes: { price: number }[] }): number {
    return Math.min(...event.ticketTypes.map((t) => t.price));
  }

  private matchesPriceFilter(event: { ticketTypes: { price: number }[] }, filter: PriceFilter): boolean {
    const min = this.lowestPrice(event);
    if (filter === 'free') return min === 0;
    if (filter === 'under-50') return min > 0 && min < 50;
    if (filter === '50-plus') return min >= 50;
    return true;
  }

  private matchesDateFilter(dateStr: string, filter: DateFilter): boolean {
    const eventDate = new Date(dateStr + 'T00:00:00');
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (filter === 'upcoming') {
      return eventDate.getTime() >= now.getTime();
    }
    if (filter === 'this-week') {
      const weekFromNow = new Date(now);
      weekFromNow.setDate(now.getDate() + 7);
      return eventDate >= now && eventDate <= weekFromNow;
    }
    if (filter === 'this-month') {
      return (
        eventDate.getFullYear() === now.getFullYear() &&
        eventDate.getMonth() === now.getMonth()
      );
    }
    return true;
  }
}
