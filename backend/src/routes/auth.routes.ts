import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
  getProfile,
  updateProfile,
  changePassword
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { rateLimit } from "express-rate-limit";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again later."
  }
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/refresh", authLimiter, refresh);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getProfile);
router.patch("/me", authenticate, updateProfile);
router.post("/change-password", authenticate, changePassword);

export default router;
