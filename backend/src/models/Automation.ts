import mongoose, { Schema } from "mongoose";

const automationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true },
  description: String,
  trigger: { type: Schema.Types.Mixed, required: true },
  actions: { type: [Schema.Types.Mixed], default: [] },
  schedule: Schema.Types.Mixed,
  status: { type: String, enum: ["draft", "active", "paused", "failed"], default: "draft" },
  lastExecutedAt: Date,
  nextExecutionAt: Date
}, { timestamps: true });

automationSchema.index({ status: 1, nextExecutionAt: 1 });
export default mongoose.models.Automation || mongoose.model("Automation", automationSchema);
