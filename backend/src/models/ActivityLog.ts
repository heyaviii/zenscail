import mongoose, { Schema } from "mongoose";

const activityLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
  action: { type: String, required: true },
  details: { type: Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ["success", "failure"], default: "success" },
  error: String,
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

activityLogSchema.index({ userId: 1, timestamp: -1 });
export default mongoose.models.ActivityLog || mongoose.model("ActivityLog", activityLogSchema);
