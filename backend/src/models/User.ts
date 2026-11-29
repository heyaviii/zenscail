
import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  refreshTokenHash: { type: String, select: false },
  avatar: String,
  authProvider: {
    type: String,
    enum: ["local", "google", "mixed"],
    default: "local"
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  },
  status: {
    type: String,
    enum: ["active", "disabled"],
    default: "active"
  },
  preferences: {
    timezone: { type: String, default: "Asia/Kolkata" },
    theme: {
      type: String,
      enum: ["light", "dark", "system"],
      default: "system"
    }
  }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", userSchema);
