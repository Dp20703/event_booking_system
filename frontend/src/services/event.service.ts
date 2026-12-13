import api from "./api";
import type { EventFilters, IEvent } from "../types/event.types";

interface EventsResponse {
  count: number;
  events: IEvent[];
}

export const eventService = {
  async getEvents(filters: EventFilters): Promise<IEvent[]> {
    const params: Record<string, string> = {};

    if (filters.name.trim()) {
      params.name = filters.name.trim();
    }

    if (filters.venue.trim()) {
      params.venue = filters.venue.trim();
    }

    if (filters.category) {
      params.category = filters.category;
    }

    if (filters.date) {
      params.startDate = filters.date;
      params.endDate = filters.date;
    }

    if (filters.minPrice !== "") {
      params.minPrice = filters.minPrice;
    }

    if (filters.maxPrice !== "") {
      params.maxPrice = filters.maxPrice;
    }

    const response = await api.get<EventsResponse>("/events/search", {
      params,
    });

    return response.data.events;
  },
};
