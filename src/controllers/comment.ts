import { Response } from "express";
import Comment from "../models/comment";
import { AuthRequest } from "../middleware/auth";
import { Request } from "express";

export const createComment = async (req: AuthRequest, res: Response) => {
  try {
    const comment = await Comment.create({ ...req.body, author: req.userId });
    res.status(201).json(comment);
  } catch (err) {
    res.status(400).json({ message: "Bad request" });
  }
};

export const getAllComments = async (req: Request, res: Response) => {
  try {
    const filter: { postId?: string } = {};
    if (req.query.postId) {
      filter.postId = req.query.postId as string;
    }
    const comments = await Comment.find(filter);
    res.status(200).json(comments);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getCommentById = async (req: Request, res: Response) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      res.status(404).json({ message: "Comment not found" });
      return;
    }
    res.status(200).json(comment);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateComment = async (req: Request, res: Response) => {
  try {
    const comment = await Comment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!comment) {
      res.status(404).json({ message: "Comment not found" });
      return;
    }
    res.status(200).json(comment);
  } catch (err) {
    res.status(400).json({ message: "Bad request" });
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (!comment) {
      res.status(404).json({ message: "Comment not found" });
      return;
    }
    res.status(200).json({ message: "Comment deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
