import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import googleOAuthRoutes from "./routes/google-oauth.routes.js";
import productivityRoutes from "./routes/productivity.routes.js";
import aiRoutes from "./routes/ai.routes.js";

dotenv.config();

export const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Welcome to ZenScail API" });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "healthy", service: "ZenScail API" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/integrations/google", googleOAuthRoutes);
app.use("/api/v1/productivity", productivityRoutes);
app.use("/api/v1/ai", aiRoutes);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`ZenScail API running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== "test") {
  void startServer();
}

export default app;
