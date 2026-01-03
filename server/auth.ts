import { Express, Request, Response } from "express";
import session from "express-session";
import crypto from "crypto";
import { storage } from "./storage";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

declare module "express-session" {
  interface SessionData {
    userId?: string;
    oauthState?: string;
  }
}

function getBaseUrl(req: Request): string {
  const host = req.headers.host || "localhost:5000";
  let protocol = req.headers["x-forwarded-proto"] || req.protocol || "http";
  // Handle case where x-forwarded-proto is an array or comma-separated
  if (Array.isArray(protocol)) {
    protocol = protocol[0];
  } else if (typeof protocol === "string" && protocol.includes(",")) {
    protocol = protocol.split(",")[0].trim();
  }
  const baseUrl = `${protocol}://${host}`;
  console.log("getBaseUrl: host =", host, "protocol =", protocol, "baseUrl =", baseUrl);
  return baseUrl;
}

function generateState(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function setupAuthRoutes(app: Express) {
  const isProduction = process.env.NODE_ENV === "production";
  
  app.use(
    session({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: isProduction,
        httpOnly: true,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      },
    })
  );

  app.get("/api/auth/me", async (req, res) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.json({ user: null });
      }
      const user = await storage.getUser(userId);
      if (!user) {
        req.session.destroy(() => {});
        return res.json({ user: null });
      }
      res.json({
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          profileImage: user.profileImage,
          provider: user.provider,
        },
      });
    } catch (error) {
      console.error("Auth check error:", error);
      res.json({ user: null });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/google", (req, res) => {
    if (!GOOGLE_CLIENT_ID) {
      console.error("Google OAuth: GOOGLE_CLIENT_ID not configured");
      return res.status(500).json({ error: "Google OAuth not configured" });
    }
    const state = generateState();
    req.session.oauthState = state;
    
    const baseUrl = getBaseUrl(req);
    const redirectUri = `${baseUrl}/api/auth/google/callback`;
    const scope = encodeURIComponent("email profile");
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&access_type=offline&state=${state}&prompt=select_account`;
    
    console.log("Google OAuth: Redirecting to Google");
    console.log("Google OAuth: Redirect URI =", redirectUri);
    
    res.redirect(authUrl);
  });

  app.get("/api/auth/google/callback", async (req, res) => {
    try {
      const { code, state, error: oauthError, error_description } = req.query;
      
      // Google에서 오류를 반환한 경우
      if (oauthError) {
        console.error("Google OAuth error from provider:", oauthError, error_description);
        return res.redirect(`/?error=google_denied&message=${encodeURIComponent(String(error_description || oauthError))}`);
      }
      
      if (!state || state !== req.session.oauthState) {
        console.error("Google OAuth state mismatch. Expected:", req.session.oauthState, "Got:", state);
        return res.redirect("/?error=invalid_state");
      }
      delete req.session.oauthState;
      
      if (!code || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
        return res.redirect("/?error=google_auth_failed");
      }

      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/google/callback`;

      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: code as string,
          client_id: GOOGLE_CLIENT_ID,
          client_secret: GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      const tokenData = await tokenResponse.json();
      console.log("Google OAuth: Token response status:", tokenResponse.status);
      
      if (!tokenData.access_token) {
        console.error("Google token error:", JSON.stringify(tokenData));
        return res.redirect(`/?error=google_token_failed&detail=${encodeURIComponent(tokenData.error || 'unknown')}`);
      }
      
      console.log("Google OAuth: Successfully obtained access token");

      const userInfoResponse = await fetch(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
      );

      const userInfo = await userInfoResponse.json();
      if (!userInfo.id) {
        return res.redirect("/?error=google_userinfo_failed");
      }

      let user = await storage.getUserByProviderId("google", userInfo.id);
      if (!user) {
        user = await storage.createUser({
          email: userInfo.email,
          displayName: userInfo.name,
          profileImage: userInfo.picture,
          provider: "google",
          providerId: userInfo.id,
        });
      } else {
        await storage.updateUser(user.id, {
          displayName: userInfo.name,
          profileImage: userInfo.picture,
        });
      }

      req.session.userId = user.id;
      res.redirect("/?login=success");
    } catch (error) {
      console.error("Google OAuth error:", error);
      res.redirect("/?error=google_auth_error");
    }
  });

  app.get("/api/auth/naver", (req, res) => {
    if (!NAVER_CLIENT_ID) {
      console.error("Naver OAuth: NAVER_CLIENT_ID not configured");
      return res.status(500).json({ error: "Naver OAuth not configured" });
    }
    const state = generateState();
    req.session.oauthState = state;
    
    const baseUrl = getBaseUrl(req);
    const redirectUri = `${baseUrl}/api/auth/naver/callback`;
    const authUrl = `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${NAVER_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;
    
    console.log("Naver OAuth: Redirecting to Naver");
    console.log("Naver OAuth: Redirect URI =", redirectUri);
    console.log("Naver OAuth: State =", state);
    
    req.session.save((err) => {
      if (err) {
        console.error("Naver OAuth: Session save error:", err);
      }
      res.redirect(authUrl);
    });
  });

  app.get("/api/auth/naver/callback", async (req, res) => {
    try {
      const { code, state, error: naverError, error_description } = req.query;
      
      console.log("Naver OAuth Callback received");
      console.log("Naver OAuth: code =", code ? "present" : "missing");
      console.log("Naver OAuth: state =", state);
      console.log("Naver OAuth: session state =", req.session.oauthState);
      
      if (naverError) {
        console.error("Naver OAuth error from provider:", naverError, error_description);
        return res.redirect(`/?error=naver_denied&message=${encodeURIComponent(String(error_description || naverError))}`);
      }
      
      if (!state || state !== req.session.oauthState) {
        console.error("Naver OAuth state mismatch. Expected:", req.session.oauthState, "Got:", state);
        return res.redirect("/?error=invalid_state");
      }
      delete req.session.oauthState;
      
      if (!code || !NAVER_CLIENT_ID || !NAVER_CLIENT_SECRET) {
        return res.redirect("/?error=naver_auth_failed");
      }

      const tokenUrl = `https://nid.naver.com/oauth2.0/token?grant_type=authorization_code&client_id=${NAVER_CLIENT_ID}&client_secret=${NAVER_CLIENT_SECRET}&code=${code}&state=${state}`;
      const tokenResponse = await fetch(tokenUrl);
      const tokenData = await tokenResponse.json();

      if (!tokenData.access_token) {
        console.error("Naver token error:", tokenData);
        return res.redirect("/?error=naver_token_failed");
      }

      const userInfoResponse = await fetch(
        "https://openapi.naver.com/v1/nid/me",
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
      );

      const userInfoData = await userInfoResponse.json();
      if (userInfoData.resultcode !== "00" || !userInfoData.response?.id) {
        return res.redirect("/?error=naver_userinfo_failed");
      }

      const userInfo = userInfoData.response;
      let user = await storage.getUserByProviderId("naver", userInfo.id);
      if (!user) {
        user = await storage.createUser({
          email: userInfo.email,
          displayName: userInfo.nickname || userInfo.name,
          profileImage: userInfo.profile_image,
          provider: "naver",
          providerId: userInfo.id,
        });
      } else {
        await storage.updateUser(user.id, {
          displayName: userInfo.nickname || userInfo.name,
          profileImage: userInfo.profile_image,
        });
      }

      req.session.userId = user.id;
      res.redirect("/?login=success");
    } catch (error) {
      console.error("Naver OAuth error:", error);
      res.redirect("/?error=naver_auth_error");
    }
  });
}
