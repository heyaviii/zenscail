import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { google } from "googleapis";
import ConnectedAccount from "../models/ConnectedAccount.js";
import { encryptToken } from "../services/auth/encryption.service.js";
import {
  createGoogleOAuthClient,
  GOOGLE_SCOPES
} from "../services/auth/google-oauth.service.js";

export const startGoogleOAuth = (req: Request, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is missing");

    const state = jwt.sign(
      { sub: req.userId, purpose: "google_oauth" },
      secret,
      { expiresIn: "10m" }
    );

    const oauthClient = createGoogleOAuthClient();

    const url = oauthClient.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: GOOGLE_SCOPES,
      state
    });

    return res.redirect(url);
  } catch (error) {
    console.error("Google OAuth start error:", error);
    return res.status(500).json({ success: false, message: "Unable to start Google connection" });
  }
};

export const googleOAuthCallback = async (req: Request, res: Response) => {
  try {
    const { code, state, error } = req.query;

    if (error) {
      return res.status(400).json({ success: false, message: "Google authorization was denied" });
    }

    if (typeof code !== "string" || typeof state !== "string") {
      return res.status(400).json({ success: false, message: "Missing OAuth code or state" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is missing");

    const payload = jwt.verify(state, secret) as jwt.JwtPayload;

    if (!payload.sub || payload.purpose !== "google_oauth") {
      return res.status(401).json({ success: false, message: "Invalid OAuth state" });
    }

    const oauthClient = createGoogleOAuthClient();
    const { tokens } = await oauthClient.getToken(code);

    if (!tokens.access_token) {
      throw new Error("Google did not return an access token");
    }

    oauthClient.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: "v2", auth: oauthClient });
    const profile = await oauth2.userinfo.get();

    const email = profile.data.email;
    const googleId = profile.data.id;

    if (!email || !googleId) {
      throw new Error("Unable to retrieve Google account information");
    }

    const existing = await ConnectedAccount.findOne({
      userId: payload.sub,
      provider: "google"
    }).select("+refreshTokenEncrypted");

    const update: Record<string, unknown> = {
      providerAccountId: googleId,
      email,
      accessTokenEncrypted: encryptToken(tokens.access_token),
      scopes: tokens.scope?.split(" ") ?? [],
      expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
      status: "connected"
    };

    if (tokens.refresh_token) {
      update.refreshTokenEncrypted = encryptToken(tokens.refresh_token);
    } else if (existing?.refreshTokenEncrypted) {
      update.refreshTokenEncrypted = existing.refreshTokenEncrypted;
    }

    await ConnectedAccount.findOneAndUpdate(
      { userId: payload.sub, provider: "google" },
      { $set: update },
      { upsert: true, new: true, runValidators: true }
    );

    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head><title>ZenScail Google Connected</title></head>
        <body style="font-family:Arial;text-align:center;padding:60px">
          <h1>Google account connected successfully!</h1>
          <p>You can close this window and return to ZenScail.</p>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return res.status(500).json({
      success: false,
      message: "Google account connection failed"
    });
  }
};
