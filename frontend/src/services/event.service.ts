import api from "./api";
import type { IEvent, EventFilters } from "../types/event.types";

interface EventsResponse {
  count: number;
  events: IEvent[];
}

export const eventService = {
  async getEvents(filters: EventFilters): Promise<IEvent[]> {
    const params: Record<string, string> = {};

    // Event name
    if (filters.name?.trim()) {
      params.name = filters.name.trim();
    }

    // Venue
    if (filters.venue?.trim()) {
      params.venue = filters.venue.trim();
    }

    // Category
    if (filters.category) {
      params.category = filters.category;
    }

    // Single-day date filter
    if (filters.date) {
      params.startDate = filters.date;
      params.endDate = filters.date;
    }

    // Minimum price
    if (filters.minPrice !== undefined && filters.minPrice !== null) {
      params.minPrice = String(filters.minPrice);
    }

    // Maximum price
    if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
      params.maxPrice = String(filters.maxPrice);
    }

    const response = await api.get<EventsResponse>("/events/search", {
      params,
    });

    return response.data.events;
  },
};
