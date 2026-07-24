import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventItem } from '../../../core/models/event.model';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './event-card.component.html',
  styleUrl: './event-card.component.scss',
})
export class EventCardComponent {
  @Input({ required: true }) event!: EventItem;
  @Input() isFavorite = false;
  @Output() toggleFavorite = new EventEmitter<string>();

  get lowestPrice(): number {
    return Math.min(...this.event.ticketTypes.map((t) => t.price));
  }

  get priceLabel(): string {
    return this.lowestPrice === 0 ? 'Free' : `From $${this.lowestPrice}`;
  }
}
