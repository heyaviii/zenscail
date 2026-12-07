import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import RefreshSession from "../models/RefreshSession.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashRefreshToken
} from "../services/auth/token.service.js";

const refreshCookieName = "zenscail_refresh";

const setRefreshCookie = (res: Response, token: string) => {
  res.cookie(refreshCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

const clearRefreshCookie = (res: Response) => {
  res.clearCookie(refreshCookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth"
  });
};

const createRefreshSession = async (
  userId: string,
  refreshToken: string,
  req: Request
) => {
  const payload = verifyRefreshToken(refreshToken);
  await RefreshSession.create({
    userId,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: new Date((payload.exp ?? 0) * 1000),
    userAgent: req.get("user-agent")?.slice(0, 500),
    ipAddress: req.ip
  });
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const userId = new mongoose.Types.ObjectId();
    const accessToken = generateAccessToken(userId.toString());
    const refreshToken = generateRefreshToken(userId.toString());

    const user = await User.create({
      _id: userId,
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      authProvider: "local"
    });

    await createRefreshSession(userId.toString(), refreshToken, req);

    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken
      }
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to register user"
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: String(email).trim().toLowerCase()
    }).select("+passwordHash");

    if (!user || !user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "This account is disabled"
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await createRefreshSession(user._id.toString(), refreshToken, req);

    setRefreshCookie(res, refreshToken);

    return res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to login"
    });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.[refreshCookieName] as string | undefined;

    if (!refreshToken) {
      return res.status(401).json({ success: false, message: "Refresh session is required" });
    }

    const payload = verifyRefreshToken(refreshToken);

    if (!payload.sub || payload.type !== "refresh") {
      return res.status(401).json({ success: false, message: "Invalid refresh token" });
    }

    const newRefreshToken = generateRefreshToken(payload.sub, payload.sid);
    const newAccessToken = generateAccessToken(payload.sub);
    const payloadExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const session = await RefreshSession.findOneAndUpdate(
      {
        userId: payload.sub,
        tokenHash: hashRefreshToken(refreshToken),
        revokedAt: null,
        expiresAt: { $gt: new Date() }
      },
      {
        $set: {
          tokenHash: hashRefreshToken(newRefreshToken),
          expiresAt: payloadExpiresAt
        }
      },
      { new: true }
    );

    if (!session) {
      return res.status(401).json({ success: false, message: "Refresh token is invalid, expired or already used" });
    }

    setRefreshCookie(res, newRefreshToken);

    return res.json({
      success: true,
      message: "Tokens refreshed successfully",
      data: { accessToken: newAccessToken }
    });
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.[refreshCookieName] as string | undefined;

    if (refreshToken) {
      await RefreshSession.updateOne(
        { tokenHash: hashRefreshToken(refreshToken), revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }

    clearRefreshCookie(res);

    return res.json({ success: true, message: "Logged out successfully" });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to logout" });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.userId).select(
      "name email avatar role preferences createdAt"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.json({
      success: true,
      data: { user }
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile"
    });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const update: Record<string, unknown> = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) update.name = req.body.name.trim();
    if (typeof req.body.avatar === "string") update.avatar = req.body.avatar;
    if (req.body.preferences && typeof req.body.preferences === "object") {
      const preferences = req.body.preferences as Record<string, unknown>;
      if (typeof preferences.timezone === "string") update["preferences.timezone"] = preferences.timezone;
      if (["light", "dark", "system"].includes(String(preferences.theme))) update["preferences.theme"] = preferences.theme;
    }
    const user = await User.findByIdAndUpdate(req.userId, { $set: update }, { new: true, runValidators: true }).select("name email avatar role preferences createdAt");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, data: { user } });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to update profile" });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
      return res.status(400).json({ success: false, message: "Current and new passwords are required" });
    }
    if (newPassword.length < 8) return res.status(400).json({ success: false, message: "New password must contain at least 8 characters" });

    const user = await User.findById(req.userId).select("+passwordHash");
    if (!user?.passwordHash) return res.status(400).json({ success: false, message: "Password change is unavailable for this account" });
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    await RefreshSession.updateMany({ userId: req.userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
    clearRefreshCookie(res);
    return res.json({ success: true, message: "Password changed. Please log in again." });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to change password" });
  }
};
