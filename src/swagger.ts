const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Web App 2 API",
    version: "1.0.0",
    description: "REST API with JWT authentication",
  },
  servers: [{ url: "http://localhost:3000" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http" as const,
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      User: {
        type: "object" as const,
        properties: {
          _id: { type: "string" },
          username: { type: "string" },
          email: { type: "string" },
        },
      },
      Post: {
        type: "object" as const,
        properties: {
          _id: { type: "string" },
          title: { type: "string" },
          content: { type: "string" },
          sender: { type: "string" },
        },
      },
      Comment: {
        type: "object" as const,
        properties: {
          _id: { type: "string" },
          content: { type: "string" },
          postId: { type: "string" },
          author: { type: "string" },
        },
      },
    },
  },
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["username", "email", "password"],
                properties: {
                  username: { type: "string" },
                  email: { type: "string" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "User registered" },
          "400": { description: "User already exists" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Login successful" },
          "400": { description: "Invalid credentials" },
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refreshToken"],
                properties: {
                  refreshToken: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Logged out" },
        },
      },
    },
    "/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Refresh access token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refreshToken"],
                properties: {
                  refreshToken: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Tokens refreshed" },
          "403": { description: "Invalid refresh token" },
        },
      },
    },
    "/user": {
      get: {
        tags: ["Users"],
        summary: "Get all users",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "List of users" },
        },
      },
    },
    "/user/{id}": {
      get: {
        tags: ["Users"],
        summary: "Get user by ID",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "User found" },
          "404": { description: "User not found" },
        },
      },
      put: {
        tags: ["Users"],
        summary: "Update user",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  username: { type: "string" },
                  email: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "User updated" },
          "404": { description: "User not found" },
        },
      },
      delete: {
        tags: ["Users"],
        summary: "Delete user",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "User deleted" },
          "404": { description: "User not found" },
        },
      },
    },
    "/post": {
      get: {
        tags: ["Posts"],
        summary: "Get all posts",
        parameters: [{ name: "sender", in: "query", schema: { type: "string" } }],
        responses: {
          "200": { description: "List of posts" },
        },
      },
      post: {
        tags: ["Posts"],
        summary: "Create a post",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "content"],
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Post created" },
        },
      },
    },
    "/post/{id}": {
      get: {
        tags: ["Posts"],
        summary: "Get post by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Post found" },
          "404": { description: "Post not found" },
        },
      },
      put: {
        tags: ["Posts"],
        summary: "Update post",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Post updated" },
          "404": { description: "Post not found" },
        },
      },
      delete: {
        tags: ["Posts"],
        summary: "Delete post",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Post deleted" },
          "404": { description: "Post not found" },
        },
      },
    },
    "/comment": {
      get: {
        tags: ["Comments"],
        summary: "Get all comments",
        parameters: [{ name: "postId", in: "query", schema: { type: "string" } }],
        responses: {
          "200": { description: "List of comments" },
        },
      },
      post: {
        tags: ["Comments"],
        summary: "Create a comment",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["content", "postId"],
                properties: {
                  content: { type: "string" },
                  postId: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Comment created" },
        },
      },
    },
    "/comment/{id}": {
      get: {
        tags: ["Comments"],
        summary: "Get comment by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Comment found" },
          "404": { description: "Comment not found" },
        },
      },
      put: {
        tags: ["Comments"],
        summary: "Update comment",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  content: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Comment updated" },
          "404": { description: "Comment not found" },
        },
      },
      delete: {
        tags: ["Comments"],
        summary: "Delete comment",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "Comment deleted" },
          "404": { description: "Comment not found" },
        },
      },
    },
  },
};

export default swaggerSpec;
