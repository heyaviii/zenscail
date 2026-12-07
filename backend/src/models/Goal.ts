import mongoose, { Schema } from "mongoose";

const goalSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000, default: "" },
  status: { type: String, enum: ["active", "paused", "completed", "cancelled"], default: "active", index: true },
  targetValue: { type: Number, min: 0, default: 100 },
  currentValue: { type: Number, min: 0, default: 0 },
  unit: { type: String, trim: true, maxlength: 40, default: "percent" },
  deadlineAt: Date,
  completedAt: Date
}, { timestamps: true });

goalSchema.index({ userId: 1, status: 1, deadlineAt: 1 });

export default mongoose.models.Goal || mongoose.model("Goal", goalSchema);
