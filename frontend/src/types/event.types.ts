export const EVENT_CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface IEvent {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventFilters {
  name: string;
  venue: string;
  category: string;
  date: string;
  minPrice: string;
  maxPrice: string;
}

// export interface EventFilters {
//   name?: string;
//   venue?: string;
//   category?: string;
//   startDate?: string;
//   endDate?: string;
//   minPrice?: number;
//   maxPrice?: number;
// }
