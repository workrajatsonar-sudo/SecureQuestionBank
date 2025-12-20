import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import createMemoryStore from "memorystore";
import jwt from "jsonwebtoken";
import { storage } from "./storage";

const MemoryStore = createMemoryStore(session);

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const memoryStore = new MemoryStore();
  return session({
    secret: process.env.SESSION_SECRET!,
    store: memoryStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  try {
    await storage.upsertUser({
      id: claims["sub"],
      email: claims["email"],
      firstName: claims["first_name"],
      lastName: claims["last_name"],
      profileImageUrl: claims["profile_image_url"],
    });
  } catch (error) {
    // Gracefully handle database errors - user can still be logged in
    console.log("[AUTH] Warning: Could not save user to database:", (error as Error).message);
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  // Keep track of registered strategies
  const registeredStrategies = new Set<string>();

  // Helper function to ensure strategy exists for a domain
  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify,
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

  // PRIORITY 1: Check for admin JWT token in Authorization header
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded.type === "admin") {
        console.log("[AUTH] Admin token verified");
        // Set req.user for admin token so endpoints can access req.user.claims.sub
        (req as any).user = {
          claims: {
            sub: "admin-system",
          },
        };
        return next();
      }
    } catch (error) {
      console.log("[AUTH] Admin token verification failed:", (error as Error).message);
    }
  }

  // PRIORITY 2: Check for Replit Auth session
  const user = req.user as any;
  if (!req.isAuthenticated()) {
    console.log("[AUTH] Not authenticated via session");
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (!user?.expires_at) {
    console.log("[AUTH] No expiration time on session");
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    console.log("[AUTH] Session valid");
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    console.log("[AUTH] No refresh token");
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    console.log("[AUTH] Session refreshed");
    return next();
  } catch (error) {
    console.log("[AUTH] Session refresh failed");
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};

export const isAdmin: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

  // Check for admin JWT token first (takes priority)
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded.type === "admin") {
        console.log("[ADMIN] Admin token verified");
        return next();
      }
    } catch (error) {
      console.log("[ADMIN] Admin token verification failed:", (error as Error).message);
    }
  }

  // Check for Replit Auth admin user
  const userId = (req.user as any)?.claims?.sub;
  if (!userId) {
    console.log("[ADMIN] No user ID found");
    return res.status(403).json({ message: "Forbidden: Admin access required" });
  }

  const user = await storage.getUser(userId);
  if (!user || user.role !== "admin") {
    console.log("[ADMIN] User is not admin");
    return res.status(403).json({ message: "Forbidden: Admin access required" });
  }

  console.log("[ADMIN] Replit Auth admin verified");
  next();
};
