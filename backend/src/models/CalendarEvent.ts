import mongoose, { Schema } from "mongoose";

const calendarEventSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  googleEventId: { type: String, required: true },
  title: { type: String, required: true },
  description: String,
  start: { type: Date, required: true },
  end: { type: Date, required: true },
  timezone: { type: String, default: "Asia/Kolkata" },
  attendees: [{ email: String, name: String, responseStatus: String }],
  status: { type: String, enum: ["confirmed", "tentative", "cancelled"], default: "confirmed" }
}, { timestamps: true });

calendarEventSchema.index({ userId: 1, googleEventId: 1 }, { unique: true });
export default mongoose.models.CalendarEvent || mongoose.model("CalendarEvent", calendarEventSchema);
