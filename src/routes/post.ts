import { Router } from "express";
import { createPost, getAllPosts, getPostById, updatePost, deletePost } from "../controllers/post";
import authMiddleware from "../middleware/auth";

const router = Router();

router.post("/", authMiddleware, createPost);
router.get("/", getAllPosts);
router.get("/:id", getPostById);
router.put("/:id", authMiddleware, updatePost);
router.delete("/:id", authMiddleware, deletePost);

export default router;
