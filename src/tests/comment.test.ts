process.env.JWT_SECRET = "test-secret";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret";

import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../app";
import User from "../models/user";
import Post from "../models/post";
import Comment from "../models/comment";

let mongo: MongoMemoryServer;
let accessToken: string;
let postId: string;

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
  await Comment.deleteMany({});

  const reg = await request(app).post("/auth/register").send({
    username: "commenter",
    email: "commenter@test.com",
    password: "123456",
  });
  accessToken = reg.body.accessToken;

  const post = await request(app)
    .post("/post")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({ title: "Test Post", content: "For comments" });
  postId = post.body._id;
});

describe("POST /comment", () => {
  it("should create a comment", async () => {
    const res = await request(app)
      .post("/comment")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ content: "Nice post!", postId });
    expect(res.status).toBe(201);
    expect(res.body.content).toBe("Nice post!");
    expect(res.body.postId).toBe(postId);
  });

  it("should fail without auth", async () => {
    const res = await request(app)
      .post("/comment")
      .send({ content: "No auth", postId });
    expect(res.status).toBe(401);
  });

  it("should fail without content", async () => {
    const res = await request(app)
      .post("/comment")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ postId });
    expect(res.status).toBe(400);
  });
});

describe("GET /comment", () => {
  beforeEach(async () => {
    await request(app)
      .post("/comment")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ content: "Comment 1", postId });
    await request(app)
      .post("/comment")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ content: "Comment 2", postId });
  });

  it("should get all comments", async () => {
    const res = await request(app).get("/comment");
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it("should filter by postId", async () => {
    const res = await request(app).get(`/comment?postId=${postId}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it("should return empty for unknown postId", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/comment?postId=${fakeId}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(0);
  });
});

describe("GET /comment/:id", () => {
  it("should get a comment by id", async () => {
    const created = await request(app)
      .post("/comment")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ content: "Find me", postId });
    const res = await request(app).get(`/comment/${created.body._id}`);
    expect(res.status).toBe(200);
    expect(res.body.content).toBe("Find me");
  });

  it("should return 404 for bad id", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/comment/${fakeId}`);
    expect(res.status).toBe(404);
  });
});

describe("PUT /comment/:id", () => {
  it("should update a comment", async () => {
    const created = await request(app)
      .post("/comment")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ content: "Old comment", postId });
    const res = await request(app)
      .put(`/comment/${created.body._id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ content: "Updated comment" });
    expect(res.status).toBe(200);
    expect(res.body.content).toBe("Updated comment");
  });
});

describe("DELETE /comment/:id", () => {
  it("should delete a comment", async () => {
    const created = await request(app)
      .post("/comment")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ content: "Delete me", postId });
    const res = await request(app)
      .delete(`/comment/${created.body._id}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(200);

    const check = await request(app).get(`/comment/${created.body._id}`);
    expect(check.status).toBe(404);
  });
});
