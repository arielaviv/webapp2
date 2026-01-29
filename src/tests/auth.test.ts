process.env.JWT_SECRET = "test-secret";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret";

import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app";
import User from "../models/user";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongo.stop();
});

afterEach(async () => {
  await User.deleteMany({});
});

const testUser = {
  username: "john",
  email: "john@test.com",
  password: "123456",
};

describe("POST /auth/register", () => {
  it("should register a new user", async () => {
    const res = await request(app).post("/auth/register").send(testUser);
    expect(res.status).toBe(201);
    expect(res.body.user.username).toBe("john");
    expect(res.body.user.email).toBe("john@test.com");
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
  });

  it("should not allow duplicate email", async () => {
    await request(app).post("/auth/register").send(testUser);
    const res = await request(app).post("/auth/register").send(testUser);
    expect(res.status).toBe(400);
  });
});

describe("POST /auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/auth/register").send(testUser);
  });

  it("should login with correct credentials", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "john@test.com",
      password: "123456",
    });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
  });

  it("should reject wrong password", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "john@test.com",
      password: "wrong",
    });
    expect(res.status).toBe(400);
  });

  it("should reject non-existent email", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "nobody@test.com",
      password: "123456",
    });
    expect(res.status).toBe(400);
  });
});

describe("POST /auth/logout", () => {
  it("should logout and invalidate refresh token", async () => {
    const reg = await request(app).post("/auth/register").send(testUser);
    const res = await request(app).post("/auth/logout").send({
      refreshToken: reg.body.refreshToken,
    });
    expect(res.status).toBe(200);

    const refreshRes = await request(app).post("/auth/refresh").send({
      refreshToken: reg.body.refreshToken,
    });
    expect(refreshRes.status).toBe(403);
  });

  it("should return 400 without refresh token", async () => {
    const res = await request(app).post("/auth/logout").send({});
    expect(res.status).toBe(400);
  });
});

describe("POST /auth/refresh", () => {
  it("should return new tokens", async () => {
    const reg = await request(app).post("/auth/register").send(testUser);
    const res = await request(app).post("/auth/refresh").send({
      refreshToken: reg.body.refreshToken,
    });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    const old = reg.body.refreshToken;
    const used = await request(app).post("/auth/refresh").send({ refreshToken: old });
    expect(used.status).toBe(403);
  });

  it("should reject invalid token", async () => {
    const res = await request(app).post("/auth/refresh").send({
      refreshToken: "garbage",
    });
    expect(res.status).toBe(403);
  });

  it("should return 400 without token", async () => {
    const res = await request(app).post("/auth/refresh").send({});
    expect(res.status).toBe(400);
  });
});
