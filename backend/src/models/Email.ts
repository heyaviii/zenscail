import mongoose, { Schema } from "mongoose";

const emailSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  gmailMessageId: { type: String, required: true },
  threadId: String,
  subject: String,
  from: String,
  to: [String],
  snippet: String,
  labels: [String],
  isRead: { type: Boolean, default: false },
  direction: { type: String, enum: ["inbound", "outbound", "unknown"], default: "unknown" },
  lastSyncedAt: Date
}, { timestamps: true });

emailSchema.index({ userId: 1, gmailMessageId: 1 }, { unique: true });
export default mongoose.models.Email || mongoose.model("Email", emailSchema);
