import mongoose, { Schema } from "mongoose";

const connectedAccountSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  provider: { type: String, enum: ["google"], required: true },
  providerAccountId: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  accessTokenEncrypted: { type: String, required: true, select: false },
  refreshTokenEncrypted: { type: String, select: false },
  scopes: [String],
  expiresAt: Date,
  status: { type: String, enum: ["connected", "expired", "revoked"], default: "connected" }
}, { timestamps: true });

connectedAccountSchema.index({ userId: 1, provider: 1 }, { unique: true });
export default mongoose.models.ConnectedAccount || mongoose.model("ConnectedAccount", connectedAccountSchema);
