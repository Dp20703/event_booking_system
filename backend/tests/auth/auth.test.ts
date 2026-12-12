import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";

import app from "../../src/app";
import User from "../../src/models/user.model";

let mongoServer: MongoMemoryServer;

describe("Authentication API", () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret-key";
    mongoServer = await MongoMemoryServer.create();

    try {
      await mongoose.connect(mongoServer.getUri(), {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });
    } catch (error) {
      console.error("MONGOOSE CONNECTION ERROR:", error);
      throw error;
    }
  }, 30000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }

    if (mongoServer) {
      await mongoServer.stop();
    }
  }, 30000);

  beforeEach(async () => {
    await User.deleteMany({});
  });

  // register API testcases
  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Darshan",
        email: "darshan@example.com",
        password: "password123",
      });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe("Registration successful");
      expect(response.body.user.email).toBe("darshan@example.com");
      expect(response.body.user.password).toBeUndefined();
      expect(response.body.token).toBeDefined();
    });

    it("should hash the password before saving", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Darshan",
        email: "darshan@example.com",
        password: "password123",
      });

      const user = await User.findOne({
        email: "darshan@example.com",
      });

      expect(user).not.toBeNull();
      expect(user!.password).not.toBe("password123");

      const isMatch = await bcrypt.compare("password123", user!.password);

      expect(isMatch).toBe(true);
    });

    it("should not allow duplicate email registration", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Darshan",
        email: "darshan@example.com",
        password: "password123",
      });

      const response = await request(app).post("/api/auth/register").send({
        name: "Another User",
        email: "darshan@example.com",
        password: "password123",
      });

      expect(response.status).toBe(409);
    });

    it("should reject invalid email", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Darshan",
        email: "invalid-email",
        password: "password123",
      });

      expect(response.status).toBe(400);
    });

    it("should reject a short password", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Darshan",
        email: "darshan@example.com",
        password: "123",
      });

      expect(response.status).toBe(400);
    });

    it("should always register a normal user, not an admin", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Darshan",
        email: "darshan@example.com",
        password: "password123",
        role: "admin",
      });

      expect(response.status).toBe(201);
      expect(response.body.user.role).toBe("user");
    });
  });

  // login API testcases
  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash("password123", 10);

      await User.create({
        name: "Darshan",
        email: "darshan@example.com",
        password: hashedPassword,
      });
    });

    it("should login with valid credentials", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "darshan@example.com",
        password: "password123",
      });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Login successful");
      expect(response.body.token).toBeDefined();
      expect(response.body.user.password).toBeUndefined();
    });

    it("should reject an incorrect password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "darshan@example.com",
        password: "wrongpassword",
      });

      expect(response.status).toBe(401);
    });

    it("should reject an unknown email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "unknown@example.com",
        password: "password123",
      });

      expect(response.status).toBe(401);
    });
  });

  // Authentication testcases
  describe("Authentication middleware", () => {
    it("should reject a request without a token", async () => {
      const response = await request(app).get("/api/auth/me");

      expect(response.status).toBe(401);
    });

    it("should reject an invalid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
    });

    it("should allow a user with a valid token", async () => {
      const user = await User.create({
        name: "Darshan",
        email: "darshan@example.com",
        password: await bcrypt.hash("password123", 10),
      });

      const token = jwt.sign(
        { id: user._id.toString(), role: user.role },
        process.env.JWT_SECRET!,
      );

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe("darshan@example.com");
    });
  });

  // Admin Authentication testcases
  describe("Admin authorization middleware", () => {
    it("should reject normal users", async () => {
      const user = await User.create({
        name: "Normal User",
        email: "user@example.com",
        password: await bcrypt.hash("password123", 10),
      });

      const token = jwt.sign(
        { id: user._id.toString(), role: "user" },
        process.env.JWT_SECRET!,
      );

      const response = await request(app)
        .get("/api/admin/dashboard")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(403);
    });

    it("should allow admin users", async () => {
      const admin = await User.create({
        name: "Admin",
        email: "admin@example.com",
        password: await bcrypt.hash("password123", 10),
        role: "admin",
      });

      const token = jwt.sign(
        { id: admin._id.toString(), role: "admin" },
        process.env.JWT_SECRET!,
      );

      const response = await request(app)
        .get("/api/admin/dashboard")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
    });
  });
});
