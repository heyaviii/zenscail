import mongoose, { Schema } from "mongoose";

const taskSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000, default: "" },
  status: { type: String, enum: ["todo", "in_progress", "completed", "cancelled"], default: "todo", index: true },
  priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium", index: true },
  dueAt: Date,
  reminderAt: Date,
  category: { type: String, trim: true, maxlength: 80, default: "General" },
  tags: [{ type: String, trim: true, maxlength: 40 }],
  completedAt: Date,
  parentTaskId: { type: Schema.Types.ObjectId, ref: "Task", default: null }
}, { timestamps: true });

taskSchema.index({ userId: 1, status: 1, dueAt: 1 });
taskSchema.index({ userId: 1, title: "text", description: "text", tags: "text" });

export default mongoose.models.Task || mongoose.model("Task", taskSchema);
