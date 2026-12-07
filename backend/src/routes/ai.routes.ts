import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate } from "../middleware/auth.middleware.js";
import { chat, listConversations, getConversation } from "../controllers/ai.controller.js";

const router = Router();
router.use(authenticate);
router.use(rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: "draft-8", legacyHeaders: false }));

router.get("/conversations", listConversations);
router.get("/conversations/:id", getConversation);
router.post("/chat", chat);

export default router;
