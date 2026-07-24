import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';
import { EventItem } from '../models/event.model';

const FAVORITES_KEY = 'emp-favorites';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly http = inject(HttpClient);

  private readonly _events = signal<EventItem[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _favorites = signal<Set<string>>(this.readFavorites());

  readonly events = this._events.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly favorites = this._favorites.asReadonly();

  readonly categories = computed(() =>
    Array.from(new Set(this._events().map((e) => e.category))).sort()
  );

  loadEvents(): void {
    this._loading.set(true);
    this._error.set(null);
    this.http
      .get<EventItem[]>('/api/events')
      .pipe(
        tap((events) => this._events.set(events)),
        catchError(() => {
          this._error.set('Could not load events. Please try again.');
          return of([] as EventItem[]);
        }),
        finalize(() => this._loading.set(false))
      )
      .subscribe();
  }

  getEvent(id: string) {
    return this.http.get<EventItem>(`/api/events/${id}`);
  }

  isFavorite(id: string): boolean {
    return this._favorites().has(id);
  }

  toggleFavorite(id: string): void {
    const next = new Set(this._favorites());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this._favorites.set(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(next)));
  }

  private readFavorites(): Set<string> {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  }
}
