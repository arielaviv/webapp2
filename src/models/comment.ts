import mongoose, { Document, Schema } from "mongoose";

export interface IComment extends Document {
  content: string;
  postId: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
}

const commentSchema = new Schema<IComment>({
  content: { type: String, required: true },
  postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  author: { type: Schema.Types.ObjectId, ref: "User", required: true },
});

export default mongoose.model<IComment>("Comment", commentSchema);
