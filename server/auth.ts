import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy, type Profile } from "passport-google-oauth20";
import type { Express, NextFunction, Request, Response } from "express";
import { z } from "zod";
import type { User } from "@shared/models/auth";
import { forgotPasswordSchema, loginUserSchema, publicUserSchema, registerUserSchema, resetPasswordSchema } from "@shared/models/auth";
import { customerProfileUpdateSchema } from "@shared/schema";
import { appAuthStorage } from "./app-auth-storage";
import { isResendConfigured, sendPasswordResetEmail } from "./mail";

declare module "express-session" {
  interface SessionData {
    returnTo?: string;
  }
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

function verifyPassword(password: string, storedPasswordHash: string | null): boolean {
  if (!storedPasswordHash) {
    return false;
  }

  const [salt, storedKey] = storedPasswordHash.split(":");
  if (!salt || !storedKey) {
    return false;
  }

  const derivedKey = scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(storedKey, "hex");
  return storedBuffer.length === derivedKey.length && timingSafeEqual(storedBuffer, derivedKey);
}

function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function toPublicUser(user: User) {
  return publicUserSchema.parse({
    id: user.id,
    email: user.email ?? null,
    authProvider: user.authProvider,
    googleId: user.googleId ?? null,
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    profileImageUrl: user.profileImageUrl ?? null,
    createdAt: user.createdAt ?? null,
    updatedAt: user.updatedAt ?? null,
  });
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "development-session-secret-change-me";
}

function normalizeUrl(url: string | undefined): string | null {
  const value = url?.trim();
  if (!value) {
    return null;
  }

  return value.replace(/\/$/, "");
}

function getFrontendUrl(): string {
  return (process.env.APP_URL || "http://127.0.0.1:5000").replace(/\/$/, "");
}

function getBackendUrl(): string {
  return normalizeUrl(process.env.BACKEND_URL) ?? getFrontendUrl();
}

function getGoogleOAuthConfig(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  if (!clientId && !clientSecret) {
    return null;
  }

  if (!clientId || !clientSecret) {
    console.warn("[auth] Google OAuth is partially configured and will be disabled until both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set.");
    return null;
  }

  return { clientId, clientSecret };
}

function isDevelopmentLikeEnvironment(): boolean {
  return process.env.NODE_ENV !== "production";
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);

  const PgStore = connectPgSimple(session);
  const sessionStore = process.env.DATABASE_URL
    ? new PgStore({
        conString: process.env.DATABASE_URL,
        tableName: "sessions",
        createTableIfMissing: true,
      })
    : undefined;

  app.use(
    session({
      secret: getSessionSecret(),
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 7,
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  const googleOAuthConfig = getGoogleOAuthConfig();

  passport.use(
    new LocalStrategy(
      { usernameField: "email", passwordField: "password" },
      async (email, password, done) => {
        try {
          const normalizedEmail = email.trim().toLowerCase();
          const user = await appAuthStorage.getUserByEmail(normalizedEmail);
          if (!user || !verifyPassword(password, user.passwordHash)) {
            return done(null, false, { message: "Identifiants invalides" });
          }
          return done(null, user);
        } catch (error) {
          return done(error as Error);
        }
      }
    )
  );

  if (googleOAuthConfig) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: googleOAuthConfig.clientId,
          clientSecret: googleOAuthConfig.clientSecret,
          callbackURL: `${getBackendUrl()}/api/auth/google/callback`,
        },
        async (_accessToken, _refreshToken, profile: Profile, done) => {
          try {
            const primaryEmail = profile.emails?.[0]?.value?.toLowerCase();
            if (!primaryEmail) {
              return done(new Error("Google account does not expose an email address"));
            }

            const user = await appAuthStorage.upsertGoogleUser({
              email: primaryEmail,
              googleId: profile.id,
              firstName: profile.name?.givenName ?? null,
              lastName: profile.name?.familyName ?? null,
              profileImageUrl: profile.photos?.[0]?.value ?? null,
            });

            return done(null, user);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
  }

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (userId: string, done) => {
    try {
      const user = await appAuthStorage.getUserById(userId);
      done(null, user ?? false);
    } catch (error) {
      done(error as Error, false);
    }
  });

  app.get("/api/auth/user", (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    return res.json(toPublicUser(req.user as User));
  });

  app.post("/api/auth/register", async (req, res) => {
    const parsed = registerUserSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message ?? "Invalid payload",
        field: parsed.error.issues[0]?.path.join("."),
      });
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const existing = await appAuthStorage.getUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(400).json({ message: "Cet email est deja utilise", field: "email" });
    }

    const user = await appAuthStorage.createLocalUser({
      ...parsed.data,
      email: normalizedEmail,
      passwordHash: hashPassword(parsed.data.password),
    });

    req.login(user, (error) => {
      if (error) {
        return res.status(500).json({ message: "Unable to create session" });
      }
      return res.json(toPublicUser(user));
    });
  });

  app.post("/api/auth/login", (req, res, next) => {
    const parsed = loginUserSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message ?? "Invalid payload",
        field: parsed.error.issues[0]?.path.join("."),
      });
    }

    req.body.email = parsed.data.email.trim().toLowerCase();

    passport.authenticate("local", (error: unknown, user: User | false) => {
      if (error) {
        return res.status(500).json({ message: "Authentication failed" });
      }
      if (!user) {
        return res.status(401).json({ message: "Identifiants invalides" });
      }

      req.login(user, (loginError) => {
        if (loginError) {
          return res.status(500).json({ message: "Unable to create session" });
        }
        return res.json(toPublicUser(user));
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((error) => {
      if (error) {
        return res.status(500).json({ message: "Logout failed" });
      }

      req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({ success: true });
      });
    });
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(200).json({ success: true });
    }

    if (process.env.NODE_ENV === "production" && !isResendConfigured()) {
      return res.status(503).json({ message: "Email service is not configured" });
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const user = await appAuthStorage.getUserByEmail(normalizedEmail);

    if (!user?.email) {
      return res.json({ success: true });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(token);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30);

    await appAuthStorage.createPasswordResetToken(user.id, tokenHash, expiresAt);

    const resetUrl = `${getFrontendUrl()}/reset-password/${token}`;
    console.log(`[auth] Password reset link for ${normalizedEmail}: ${resetUrl}`);

    if (isResendConfigured()) {
      try {
        await sendPasswordResetEmail({
          to: normalizedEmail,
          resetUrl,
          firstName: user.firstName,
        });
      } catch (error) {
        console.error("[auth] Unable to send password reset email", error);
        if (process.env.NODE_ENV === "production") {
          return res.status(502).json({ message: "Impossible d'envoyer l'email de reinitialisation" });
        }
      }
    }

    return res.json({
      success: true,
      ...(isDevelopmentLikeEnvironment() ? { resetUrl } : {}),
    });
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message ?? "Invalid payload",
        field: parsed.error.issues[0]?.path.join("."),
      });
    }

    const wasReset = await appAuthStorage.resetPasswordWithToken(
      hashResetToken(parsed.data.token),
      hashPassword(parsed.data.password)
    );

    if (!wasReset) {
      return res.status(400).json({ message: "Lien invalide ou expire", field: "token" });
    }

    return res.json({ success: true });
  });

  app.get("/api/auth/google", (req, res, next) => {
    if (!googleOAuthConfig) {
      return res.status(503).json({ message: "Google auth is not configured" });
    }

    req.session.returnTo = typeof req.query.returnTo === "string" ? req.query.returnTo : "/account";
    passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
  });

  app.get("/api/auth/google/callback", (req, res, next) => {
    if (!googleOAuthConfig) {
      return res.redirect("/account?auth=unavailable");
    }

    passport.authenticate("google", { session: true }, (error: unknown, user: User | false) => {
      if (error || !user) {
        return res.redirect("/account?auth=error");
      }

      req.login(user, (loginError) => {
        if (loginError) {
          return res.redirect("/account?auth=error");
        }

        const redirectTo = req.session.returnTo || "/account";
        delete req.session.returnTo;
        return res.redirect(redirectTo);
      });
    })(req, res, next);
  });

  app.get("/api/orders", requireAuthenticated, async (req, res) => {
    const user = req.user as User;
    const orders = await appAuthStorage.listOrdersForUser(user.id);
    res.json(orders);
  });

  app.get("/api/auth/customer-profile", requireAuthenticated, async (req, res) => {
    const user = req.user as User;
    await appAuthStorage.ensureCustomerProfile(user.id);
    const profile = await appAuthStorage.getCustomerProfile(user.id);
    res.json(profile);
  });

  app.put("/api/auth/customer-profile", requireAuthenticated, async (req, res) => {
    const parsed = customerProfileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message ?? "Invalid payload",
        field: parsed.error.issues[0]?.path.join("."),
      });
    }

    const user = req.user as User;
    const profile = await appAuthStorage.upsertCustomerProfile(user.id, parsed.data);
    res.json(profile);
  });
}

export function requireAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }
  return next();
}

export function getAuthenticatedUser(req: Request): User | null {
  if (!req.isAuthenticated() || !req.user) {
    return null;
  }
  return req.user as User;
}