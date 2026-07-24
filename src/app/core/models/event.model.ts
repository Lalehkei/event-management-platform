export interface TicketType {
  id: string;
  name: string;
  price: number;
  available: number;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;   // ISO date, e.g. 2026-08-15
  time: string;   // e.g. "09:00 AM"
  location: string;
  venue: string;
  image: string;
  organizerName: string;
  ticketTypes: TicketType[];
}

export type DateFilter = 'all' | 'upcoming' | 'this-week' | 'this-month';
export type PriceFilter = 'all' | 'free' | 'under-50' | '50-plus';
export type SortOption = 'date-asc' | 'date-desc' | 'price-asc' | 'price-desc';
