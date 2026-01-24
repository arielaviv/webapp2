import { Response } from "express";
import Post from "../models/post";
import { AuthRequest } from "../middleware/auth";
import { Request } from "express";

export const createPost = async (req: AuthRequest, res: Response) => {
  try {
    const post = await Post.create({ ...req.body, sender: req.userId });
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ message: "Bad request" });
  }
};

export const getAllPosts = async (req: Request, res: Response) => {
  try {
    const filter: { sender?: string } = {};
    if (req.query.sender) {
      filter.sender = req.query.sender as string;
    }
    const posts = await Post.find(filter);
    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getPostById = async (req: Request, res: Response) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      res.status(404).json({ message: "Post not found" });
      return;
    }
    res.status(200).json(post);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const updatePost = async (req: Request, res: Response) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!post) {
      res.status(404).json({ message: "Post not found" });
      return;
    }
    res.status(200).json(post);
  } catch (err) {
    res.status(400).json({ message: "Bad request" });
  }
};

export const deletePost = async (req: Request, res: Response) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) {
      res.status(404).json({ message: "Post not found" });
      return;
    }
    res.status(200).json({ message: "Post deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
