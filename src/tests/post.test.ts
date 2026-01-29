process.env.JWT_SECRET = "test-secret";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret";

import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app";
import User from "../models/user";
import Post from "../models/post";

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
  await Post.deleteMany({});
  const res = await request(app).post("/auth/register").send({
    username: "poster",
    email: "poster@test.com",
    password: "123456",
  });
  accessToken = res.body.accessToken;
  userId = res.body.user._id;
});

describe("POST /post", () => {
  it("should create a post", async () => {
    const res = await request(app)
      .post("/post")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "First Post", content: "Hello world" });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("First Post");
    expect(res.body.sender).toBe(userId);
  });

  it("should fail without auth", async () => {
    const res = await request(app)
      .post("/post")
      .send({ title: "No Auth", content: "Nope" });
    expect(res.status).toBe(401);
  });

  it("should fail without required fields", async () => {
    const res = await request(app)
      .post("/post")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Missing content" });
    expect(res.status).toBe(400);
  });
});

describe("GET /post", () => {
  beforeEach(async () => {
    await request(app)
      .post("/post")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Post A", content: "AAA" });
    await request(app)
      .post("/post")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Post B", content: "BBB" });
  });

  it("should get all posts", async () => {
    const res = await request(app).get("/post");
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it("should filter by sender", async () => {
    const res = await request(app).get(`/post?sender=${userId}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it("should return empty for unknown sender", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/post?sender=${fakeId}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(0);
  });
});

describe("GET /post/:id", () => {
  it("should get a post by id", async () => {
    const created = await request(app)
      .post("/post")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Find Me", content: "Here" });
    const res = await request(app).get(`/post/${created.body._id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Find Me");
  });

  it("should return 404 for bad id", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/post/${fakeId}`);
    expect(res.status).toBe(404);
  });
});

describe("PUT /post/:id", () => {
  it("should update a post", async () => {
    const created = await request(app)
      .post("/post")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Old Title", content: "Old" });
    const res = await request(app)
      .put(`/post/${created.body._id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "New Title" });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("New Title");
  });
});

describe("DELETE /post/:id", () => {
  it("should delete a post", async () => {
    const created = await request(app)
      .post("/post")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Delete Me", content: "Bye" });
    const res = await request(app)
      .delete(`/post/${created.body._id}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(200);

    const check = await request(app).get(`/post/${created.body._id}`);
    expect(check.status).toBe(404);
  });
});
