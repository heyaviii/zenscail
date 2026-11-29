
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashRefreshToken
} from "../services/auth/token.service.js";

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
      refreshTokenHash: hashRefreshToken(refreshToken),
      authProvider: "local"
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken,
        refreshToken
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

    await User.updateOne(
      { _id: user._id },
      { $set: { refreshTokenHash: hashRefreshToken(refreshToken) } }
    );

    return res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken,
        refreshToken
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
    const { refreshToken } = req.body;

    if (!refreshToken || typeof refreshToken !== "string") {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required"
      });
    }

    const payload = verifyRefreshToken(refreshToken);

    if (!payload.sub || payload.type !== "refresh") {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token"
      });
    }

    const newRefreshToken = generateRefreshToken(payload.sub);
    const newAccessToken = generateAccessToken(payload.sub);

    const user = await User.findOneAndUpdate(
      {
        _id: payload.sub,
        refreshTokenHash: hashRefreshToken(refreshToken),
        status: "active"
      },
      {
        $set: {
          refreshTokenHash: hashRefreshToken(newRefreshToken)
        }
      },
      { new: true }
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is invalid, expired or already used"
      });
    }

    return res.json({
      success: true,
      message: "Tokens refreshed successfully",
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      }
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token"
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    await User.findByIdAndUpdate(
      req.userId,
      { $unset: { refreshTokenHash: 1 } }
    );

    return res.json({
      success: true,
      message: "Logged out successfully"
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to logout"
    });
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
