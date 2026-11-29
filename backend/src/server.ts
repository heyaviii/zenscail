import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import googleOAuthRoutes from "./routes/google-oauth.routes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Welcome to ZenScail API" });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "healthy", service: "ZenScail API" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/integrations/google", googleOAuthRoutes);

app.listen(PORT, async () => {
  try {
    await connectDB();
    console.log(`ZenScail API running at http://localhost:${PORT}`);
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
});
