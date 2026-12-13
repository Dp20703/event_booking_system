import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";

import app from "../../src/app";
import Booking from "../../src/models/booking.model";
import Event from "../../src/models/event.model";
import User from "../../src/models/user.model";

let mongoServer: MongoMemoryReplSet;
let userToken: string;
let anotherUserToken: string;
let adminToken: string;
let userId: mongoose.Types.ObjectId;
let anotherUserId: mongoose.Types.ObjectId;
let eventId: mongoose.Types.ObjectId;

const validEvent = {
  eventCode: "BOOK001",
  name: "Node.js Conference",
  venue: "Ahmedabad",
  category: "conference",
  dateTime: "2027-06-15T10:00:00.000Z",
  price: 500,
  seatsAvailable: 10,
};

const createBooking = (tickets = 2) => ({
  eventId: eventId.toString(),
  tickets,
});

describe("Booking API", () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret-key";

    mongoServer = await MongoMemoryReplSet.create({
      replSet: { count: 1 },
    });

    await mongoose.connect(mongoServer.getUri());

    await Promise.all([User.init(), Event.init(), Booking.init()]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Booking.deleteMany({}),
    ]);

    const password = await bcrypt.hash("password123", 10);

    const user = await User.create({
      name: "User One",
      email: "user1@example.com",
      password,
    });

    const anotherUser = await User.create({
      name: "User Two",
      email: "user2@example.com",
      password,
    });

    const admin = await User.create({
      name: "Admin",
      email: "admin@example.com",
      password,
      role: "admin",
    });

    userId = user._id as mongoose.Types.ObjectId;
    anotherUserId = anotherUser._id as mongoose.Types.ObjectId;

    userToken = jwt.sign(
      { id: userId.toString(), role: "user" },
      process.env.JWT_SECRET!,
    );

    anotherUserToken = jwt.sign(
      { id: anotherUserId.toString(), role: "user" },
      process.env.JWT_SECRET!,
    );

    adminToken = jwt.sign(
      { id: admin._id.toString(), role: "admin" },
      process.env.JWT_SECRET!,
    );

    const event = await Event.create(validEvent);
    eventId = event._id as mongoose.Types.ObjectId;
  });

  describe("Admin restrictions", () => {
    it("should not let an admin book tickets", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(createBooking(2));

      expect(response.status).toBe(403);
      expect(await Booking.countDocuments()).toBe(0);

      const event = await Event.findById(eventId);
      expect(event!.seatsAvailable).toBe(10);
    });

    it("should not give an admin a personal booking list", async () => {
      const response = await request(app)
        .get("/api/bookings/my")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(403);
    });
  });

  describe("POST /api/bookings", () => {
    it("should book tickets successfully", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(createBooking(2));

      expect(response.status).toBe(201);
      expect(response.body.booking.tickets).toBe(2);
      expect(response.body.booking.totalPrice).toBe(1000);
      expect(response.body.booking.status).toBe("confirmed");

      const event = await Event.findById(eventId);
      expect(event!.seatsAvailable).toBe(8);
    });

    it("should reject booking without authentication", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .send(createBooking(2));

      expect(response.status).toBe(401);
    });

    it("should reject zero tickets", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(createBooking(0));

      expect(response.status).toBe(400);
    });

    it("should reject negative tickets", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(createBooking(-2));

      expect(response.status).toBe(400);
    });

    it("should reject decimal ticket quantities", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(createBooking(1.5));

      expect(response.status).toBe(400);
    });

    it("should reject booking when seats are insufficient", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(createBooking(11));

      expect(response.status).toBe(409);

      const event = await Event.findById(eventId);
      expect(event!.seatsAvailable).toBe(10);
    });

    it("should reject booking for a nonexistent event", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: new mongoose.Types.ObjectId().toString(),
          tickets: 2,
        });

      expect(response.status).toBe(404);
    });

    it("should not allow users to set their own total price or status", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          ...createBooking(2),
          totalPrice: 1,
          status: "cancelled",
          user: anotherUserId.toString(),
        });

      expect(response.status).toBe(201);
      expect(response.body.booking.totalPrice).toBe(1000);
      expect(response.body.booking.status).toBe("confirmed");
      expect(response.body.booking.user).toBe(userId.toString());
    });

    it("should prevent concurrent bookings from overselling seats", async () => {
      const [responseA, responseB] = await Promise.all([
        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${userToken}`)
          .send(createBooking(7)),

        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${anotherUserToken}`)
          .send(createBooking(7)),
      ]);

      const statuses = [responseA.status, responseB.status].sort();

      expect(statuses).toEqual([201, 409]);

      const event = await Event.findById(eventId);
      const bookings = await Booking.find({ event: eventId });

      expect(event!.seatsAvailable).toBe(3);
      expect(bookings).toHaveLength(1);
      expect(bookings[0].tickets).toBe(7);
    });
  });

  describe("GET /api/bookings/my", () => {
    it("should return only the logged-in user's bookings", async () => {
      await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
      });

      await Booking.create({
        user: anotherUserId,
        event: eventId,
        tickets: 1,
        totalPrice: 500,
      });

      const response = await request(app)
        .get("/api/bookings/my")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.bookings).toHaveLength(1);
      expect(response.body.bookings[0].tickets).toBe(2);
    });
  });

  describe("GET /api/bookings/:id", () => {
    it("should allow the booking owner to view their booking", async () => {
      const booking = await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
      });

      const response = await request(app)
        .get(`/api/bookings/${booking._id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.booking.tickets).toBe(2);
    });

    it("should reject another user's access", async () => {
      const booking = await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
      });

      const response = await request(app)
        .get(`/api/bookings/${booking._id}`)
        .set("Authorization", `Bearer ${anotherUserToken}`);

      expect(response.status).toBe(403);
    });

    it("should allow admin to view any booking", async () => {
      const booking = await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
      });

      const response = await request(app)
        .get(`/api/bookings/${booking._id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe("PATCH /api/bookings/:id/cancel", () => {
    it("should cancel a booking and restore seats", async () => {
      const booking = await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
      });

      await Event.findByIdAndUpdate(eventId, {
        $inc: { seatsAvailable: -2 },
      });

      const response = await request(app)
        .patch(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.booking.status).toBe("cancelled");

      const event = await Event.findById(eventId);
      expect(event!.seatsAvailable).toBe(10);
    });

    it("should reject cancellation by another user", async () => {
      const booking = await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
      });

      const response = await request(app)
        .patch(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${anotherUserToken}`);

      expect(response.status).toBe(403);
    });

    it("should reject cancelling an already cancelled booking", async () => {
      const booking = await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
        status: "cancelled",
      });

      const response = await request(app)
        .patch(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(409);
    });

    it("should not restore seats more than once during concurrent cancellation", async () => {
      const booking = await Booking.create({
        user: userId,
        event: eventId,
        tickets: 2,
        totalPrice: 1000,
      });

      await Event.findByIdAndUpdate(eventId, {
        $inc: { seatsAvailable: -2 },
      });

      const [responseA, responseB] = await Promise.all([
        request(app)
          .patch(`/api/bookings/${booking._id}/cancel`)
          .set("Authorization", `Bearer ${userToken}`),

        request(app)
          .patch(`/api/bookings/${booking._id}/cancel`)
          .set("Authorization", `Bearer ${userToken}`),
      ]);

      const statuses = [responseA.status, responseB.status].sort();

      expect(statuses).toEqual([200, 409]);

      const event = await Event.findById(eventId);
      expect(event!.seatsAvailable).toBe(10);
    });
  });
});
