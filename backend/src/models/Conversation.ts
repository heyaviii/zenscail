import mongoose, { Schema } from "mongoose";

const conversationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, default: "New conversation", trim: true },
  status: { type: String, enum: ["active", "archived"], default: "active" },
  messageCount: { type: Number, default: 0 }
}, { timestamps: true });

conversationSchema.index({ userId: 1, updatedAt: -1 });
export default mongoose.models.Conversation || mongoose.model("Conversation", conversationSchema);
