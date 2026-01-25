import { Router } from "express";
import { createComment, getAllComments, getCommentById, updateComment, deleteComment } from "../controllers/comment";
import authMiddleware from "../middleware/auth";

const router = Router();

router.post("/", authMiddleware, createComment);
router.get("/", getAllComments);
router.get("/:id", getCommentById);
router.put("/:id", authMiddleware, updateComment);
router.delete("/:id", authMiddleware, deleteComment);

export default router;
