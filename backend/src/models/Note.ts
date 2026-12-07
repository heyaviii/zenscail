import mongoose, { Schema } from "mongoose";

const noteSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  content: { type: String, default: "", maxlength: 100000 },
  tags: [{ type: String, trim: true, maxlength: 40 }],
  pinned: { type: Boolean, default: false, index: true },
  archived: { type: Boolean, default: false, index: true }
}, { timestamps: true });

noteSchema.index({ userId: 1, pinned: -1, updatedAt: -1 });
noteSchema.index({ userId: 1, title: "text", content: "text", tags: "text" });

export default mongoose.models.Note || mongoose.model("Note", noteSchema);
