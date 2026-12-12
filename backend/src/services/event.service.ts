import Event from "../models/event.model";

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string | Date;
  price: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

const allowedFields = [
  "eventCode",
  "name",
  "venue",
  "category",
  "dateTime",
  "price",
  "seatsAvailable",
] as const;

class EventService {
  async createEvent(data: CreateEventInput) {
    return Event.create(data);
  }

  async getAllEvents() {
    return Event.find().sort({ dateTime: 1 });
  }

  async getEventById(id: string) {
    return Event.findById(id);
  }

  async updateEvent(id: string, data: UpdateEventInput) {
    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    return Event.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async deleteEvent(id: string) {
    return Event.findByIdAndDelete(id);
  }
}

export default new EventService();
