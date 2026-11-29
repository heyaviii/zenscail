import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
  role: { type: String, enum: ["system", "user", "assistant", "tool"], required: true },
  content: { type: String, required: true },
  toolCalls: [{
    name: String,
    arguments: Schema.Types.Mixed,
    result: Schema.Types.Mixed
  }],
  metadata: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: true });

messageSchema.index({ conversationId: 1, createdAt: 1 });
export default mongoose.models.Message || mongoose.model("Message", messageSchema);
