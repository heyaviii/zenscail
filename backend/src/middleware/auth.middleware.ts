import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../services/auth/token.service.js";

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  try {
    const token = authorization.split(" ")[1];
    const payload = verifyAccessToken(token);

    if (!payload.sub) {
      return res.status(401).json({ success: false, message: "Invalid access token" });
    }

    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired access token" });
  }
};
