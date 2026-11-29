import mongoose, { Schema } from "mongoose";

const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  type: { type: String, enum: ["info", "success", "warning", "error", "reminder"], required: true },
  message: { type: String, required: true },
  readAt: Date,
  relatedEntity: {
    entityType: String,
    entityId: Schema.Types.ObjectId
  }
}, { timestamps: true });

notificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });
export default mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
