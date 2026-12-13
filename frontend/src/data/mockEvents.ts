import type { IEvent } from "../types/event.types";

const now = new Date();

const makeDate = (daysFromNow: number, hour: number) => {
  const date = new Date(now);
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, 30, 0, 0);
  return date.toISOString();
};

export const mockEvents: IEvent[] = [
  {
    _id: "mock-1",
    eventCode: "TECH-2026",
    name: "Future of Technology Summit",
    venue: "Convention Centre, Ahmedabad",
    category: "Technology",
    dateTime: makeDate(5, 18),
    price: 799,
    seatsAvailable: 120,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  },
  {
    _id: "mock-2",
    eventCode: "MUSIC-2026",
    name: "The Midnight Music Festival",
    venue: "Riverfront Event Ground, Ahmedabad",
    category: "Music",
    dateTime: makeDate(8, 19),
    price: 1499,
    seatsAvailable: 14,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  },
  {
    _id: "mock-3",
    eventCode: "STARTUP-2026",
    name: "Startup Founders Meetup",
    venue: "IIM Ahmedabad",
    category: "Business",
    dateTime: makeDate(12, 17),
    price: 0,
    seatsAvailable: 4,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  },
  {
    _id: "mock-4",
    eventCode: "DESIGN-2026",
    name: "Creative Design Conference",
    venue: "The Forum, Ahmedabad",
    category: "Design",
    dateTime: makeDate(16, 10),
    price: 499,
    seatsAvailable: 0,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  },
];
