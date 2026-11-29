import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  startGoogleOAuth,
  googleOAuthCallback
} from "../controllers/google-oauth.controller.js";

const router = Router();

router.get("/connect", authenticate, startGoogleOAuth);
router.get("/callback", googleOAuthCallback);

export default router;
