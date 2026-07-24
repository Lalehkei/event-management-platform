export interface AttendeeInfo {
  name: string;
  email: string;
  phone: string;
}

export interface BookingTicket {
  type: string;
  quantity: number;
  price: number;
}

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id?: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  tickets: BookingTicket[];
  attendees: AttendeeInfo[];
  totalAmount: number;
  status: BookingStatus;
  bookingDate: string;
  referenceNumber: string;
}
