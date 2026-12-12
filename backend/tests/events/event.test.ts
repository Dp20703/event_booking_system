import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../../src/app";
import User from "../../src/models/user.model";
import Event from "../../src/models/event.model";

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
});
