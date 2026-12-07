import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "crypto";

const accessSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }
  return process.env.JWT_SECRET;
};

const refreshSecret = () => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is missing");
  }
  return process.env.JWT_REFRESH_SECRET;
};

export const generateAccessToken = (userId: string) =>
  jwt.sign(
    { sub: userId },
    accessSecret(),
    { expiresIn: "15m" }
  );

export const generateRefreshToken = (userId: string, sessionId?: string) =>
  jwt.sign(
    { sub: userId, type: "refresh", sid: sessionId ?? randomUUID() },
    refreshSecret(),
    { expiresIn: "7d" }
  );

export const hashRefreshToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, accessSecret()) as jwt.JwtPayload;

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, refreshSecret()) as jwt.JwtPayload;
