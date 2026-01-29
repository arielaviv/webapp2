process.env.JWT_SECRET = "test-secret";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret";

import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app";
import User from "../models/user";

let mongo: MongoMemoryServer;
let accessToken: string;
let userId: string;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongo.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  const res = await request(app).post("/auth/register").send({
    username: "admin",
    email: "admin@test.com",
    password: "123456",
  });
  accessToken = res.body.accessToken;
  userId = res.body.user._id;
});

describe("GET /user", () => {
  it("should get all users", async () => {
    const res = await request(app)
      .get("/user")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].password).toBeUndefined();
    expect(res.body[0].refreshTokens).toBeUndefined();
  });

  it("should fail without auth", async () => {
    const res = await request(app).get("/user");
    expect(res.status).toBe(401);
  });
});

describe("GET /user/:id", () => {
  it("should get user by id", async () => {
    const res = await request(app)
      .get(`/user/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.username).toBe("admin");
    expect(res.body.password).toBeUndefined();
  });

  it("should return 404 for unknown id", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/user/${fakeId}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(404);
  });
});

describe("PUT /user/:id", () => {
  it("should update user", async () => {
    const res = await request(app)
      .put(`/user/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ username: "updated" });
    expect(res.status).toBe(200);
    expect(res.body.username).toBe("updated");
  });

  it("should return 404 for unknown id", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/user/${fakeId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ username: "ghost" });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /user/:id", () => {
  it("should delete user", async () => {
    const res = await request(app)
      .delete(`/user/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(200);

    const check = await request(app)
      .get(`/user/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(check.status).toBe(404);
  });
});
