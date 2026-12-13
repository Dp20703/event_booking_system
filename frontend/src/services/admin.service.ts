import api from "./api";

export interface AdminEvent {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

export interface AdminBooking {
  _id: string;
  user: { _id: string; name?: string; email?: string } | string;
  event:
    | {
        _id: string;
        name?: string;
        eventCode?: string;
        venue?: string;
        dateTime?: string;
      }
    | string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: "confirmed" | "cancelled" | string;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user" | string;
  createdAt?: string;
}

function unwrapList<T>(data: unknown, keys: string[]): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    for (const key of keys) {
      if (Array.isArray(record[key])) return record[key] as T[];
    }
  }
  return [];
}

export const adminService = {
  async getEvents(): Promise<AdminEvent[]> {
    const { data } = await api.get("/events");
    return unwrapList<AdminEvent>(data, ["events", "data"]);
  },

  async createEvent(payload: Omit<AdminEvent, "_id">): Promise<AdminEvent> {
    const { data } = await api.post("/events", payload);
    return (data.event ?? data.data ?? data) as AdminEvent;
  },

  async updateEvent(
    id: string,
    payload: Partial<Omit<AdminEvent, "_id">>,
  ): Promise<AdminEvent> {
    const { data } = await api.put(`/events/${id}`, payload);
    console.log("RES update:", data);
    return (data.event ?? data.data ?? data) as AdminEvent;
  },

  async deleteEvent(id: string): Promise<void> {
    await api.delete(`/events/${id}`);
  },

  async addSeats(id: string, seats: number): Promise<void> {
    await api.post(`/events/${id}/add-seats`, { seats });
  },

  async getBookings(): Promise<AdminBooking[]> {
    const { data } = await api.get("/admin/bookings");
    console.log("GET bookings:", data);
    return unwrapList<AdminBooking>(data, ["bookings", "data"]);
  },

  async getUsers(): Promise<AdminUser[]> {
    const { data } = await api.get("/admin/users");
    return unwrapList<AdminUser>(data, ["users", "data"]);
  },
};
