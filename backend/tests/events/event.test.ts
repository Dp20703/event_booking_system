import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";

import app from "../../src/app";
import Event from "../../src/models/event.model";
import User from "../../src/models/user.model";

let mongoServer: MongoMemoryServer;
let adminToken: string;
let userToken: string;

const validEvent = {
  eventCode: "EVT001",
  name: "Tech Conference",
  venue: "Ahmedabad Convention Centre",
  category: "Technology",
  dateTime: "2027-05-20T10:00:00.000Z",
  price: 500,
  seatsAvailable: 100,
};

describe("Event API", () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret-key";

    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    await Promise.all([User.init(), Event.init()]);
  }, 30000);

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await mongoServer.stop();
  }, 30000);

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Event.deleteMany({})]);

    const admin = await User.create({
      name: "Admin",
      email: "admin@example.com",
      password: "hashedpassword123",
      role: "admin",
    });

    const user = await User.create({
      name: "Normal User",
      email: "user@example.com",
      password: "hashedpassword123",
      role: "user",
    });

    adminToken = jwt.sign(
      { id: admin._id.toString(), role: "admin" },
      process.env.JWT_SECRET!,
    );

    userToken = jwt.sign(
      { id: user._id.toString(), role: "user" },
      process.env.JWT_SECRET!,
    );
  });

  // create an event
  describe("POST /api/events", () => {
    it("should create an event as admin", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent);

      expect(response.status).toBe(201);
      expect(response.body.event.name).toBe("Tech Conference");
      expect(response.body.event.eventCode).toBe("EVT001");
    });

    it("should reject event creation by normal users", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validEvent);

      expect(response.status).toBe(403);
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app).post("/api/events").send(validEvent);

      expect(response.status).toBe(401);
    });

    it("should reject missing required fields", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Incomplete Event",
        });

      expect(response.status).toBe(400);
    });

    it("should reject negative event prices", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          ...validEvent,
          price: -100,
        });

      expect(response.status).toBe(400);
    });

    it("should reject duplicate event codes", async () => {
      await Event.create(validEvent);

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent);

      expect(response.status).toBe(409);
    });
  });

  // get all events
  describe("GET /api/events", () => {
    it("should return all events to a normal user", async () => {
      await Event.create(validEvent);

      const response = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
    });

    it("should return all events to an admin", async () => {
      await Event.create(validEvent);

      const response = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
    });

    it("should reject unauthenticated requests", async () => {
      const response = await request(app).get("/api/events");

      expect(response.status).toBe(401);
    });

    it("should return an empty array when no events exist", async () => {
      const response = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toEqual([]);
    });
  });

  // create an event by Id
  describe("GET /api/events/:id", () => {
    it("should return one event by ID", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .get(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.event.eventCode).toBe("EVT001");
    });

    it("should return 404 when event does not exist", async () => {
      const id = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/events/${id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(404);
    });

    it("should reject invalid event IDs", async () => {
      const response = await request(app)
        .get("/api/events/invalid-id")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
    });
  });

  // update event by Id
  describe("PUT /api/events/:id", () => {
    it("should update an event as admin", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Tech Conference",
          price: 700,
        });

      expect(response.status).toBe(200);
      expect(response.body.event.name).toBe("Updated Tech Conference");
      expect(response.body.event.price).toBe(700);
    });

    it("should reject updates by normal users", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ name: "Updated Event" });

      expect(response.status).toBe(403);
    });

    it("should return 404 when updating a missing event", async () => {
      const id = new mongoose.Types.ObjectId();

      const response = await request(app)
        .put(`/api/events/${id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated Event" });

      expect(response.status).toBe(404);
    });

    it("should reject invalid update data", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ price: -100 });

      expect(response.status).toBe(400);
    });
  });

  // delete event by Id
  describe("DELETE /api/events/:id", () => {
    it("should delete an event as admin", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(await Event.findById(event._id)).toBeNull();
    });

    it("should reject deletion by normal users", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });

    it("should return 404 when deleting a missing event", async () => {
      const id = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/events/${id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });

  // add sets to event by Admin
  describe("POST /api/events/:id/add-seats", () => {
    it("should add seats to an event as admin", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(200);
      expect(response.body.event.seatsAvailable).toBe(150);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent!.seatsAvailable).toBe(150);
    });

    it("should reject adding seats by normal users", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(403);
    });

    it("should reject requests without authentication", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .send({ seats: 50 });

      expect(response.status).toBe(401);
    });

    it("should reject zero or negative seats", async () => {
      const event = await Event.create(validEvent);

      for (const seats of [0, -10]) {
        const response = await request(app)
          .post(`/api/events/${event._id}/add-seats`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ seats });

        expect(response.status).toBe(400);
      }
    });

    it("should reject decimal seats", async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 2.5 });

      expect(response.status).toBe(400);
    });

    it("should return 404 for a nonexistent event", async () => {
      const id = new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(`/api/events/${id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(404);
    });

    it("should reject an invalid event ID", async () => {
      const response = await request(app)
        .post("/api/events/invalid-id/add-seats")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(400);
    });
  });

  // search events
  describe("GET /api/events/search", () => {
    beforeEach(async () => {
      await Event.create([
        {
          ...validEvent,
          eventCode: "SEARCH001",
          name: "React Developer Meetup",
          venue: "Ahmedabad",
          category: "Technology",
          dateTime: "2027-06-15T10:00:00.000Z",
          price: 300,
        },
        {
          ...validEvent,
          eventCode: "SEARCH002",
          name: "Java Conference",
          venue: "Surat",
          category: "Technology",
          dateTime: "2027-08-20T10:00:00.000Z",
          price: 800,
        },
        {
          ...validEvent,
          eventCode: "SEARCH003",
          name: "Music Festival",
          venue: "Ahmedabad",
          category: "Music",
          dateTime: "2027-10-10T10:00:00.000Z",
          price: 1500,
        },
      ]);
    });

    it("should search events by name", async () => {
      const response = await request(app)
        .get("/api/events/search?name=React")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
      expect(response.body.events[0].name).toBe("React Developer Meetup");
    });

    it("should search events by venue", async () => {
      const response = await request(app)
        .get("/api/events/search?venue=Ahmedabad")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(2);
    });

    it("should search events by category", async () => {
      const response = await request(app)
        .get("/api/events/search?category=Music")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
    });

    it("should filter events by date range", async () => {
      const response = await request(app)
        .get("/api/events/search?startDate=2027-07-01&endDate=2027-09-01")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
      expect(response.body.events[0].name).toBe("Java Conference");
    });

    it("should filter events by price range", async () => {
      const response = await request(app)
        .get("/api/events/search?minPrice=200&maxPrice=900")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(2);
    });

    it("should combine multiple filters", async () => {
      const response = await request(app)
        .get(
          "/api/events/search?venue=Ahmedabad&category=Technology&maxPrice=500",
        )
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
      expect(response.body.events[0].name).toBe("React Developer Meetup");
    });

    it("should return an empty array when no events match", async () => {
      const response = await request(app)
        .get("/api/events/search?name=Nonexistent")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toEqual([]);
    });

    it("should reject invalid price ranges", async () => {
      const response = await request(app)
        .get("/api/events/search?minPrice=1000&maxPrice=100")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
    });

    it("should reject invalid date ranges", async () => {
      const response = await request(app)
        .get("/api/events/search?startDate=invalid&endDate=2027-09-01")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
    });

    it("should reject unauthenticated search requests", async () => {
      const response = await request(app).get("/api/events/search?name=React");

      expect(response.status).toBe(401);
    });
  });
});
