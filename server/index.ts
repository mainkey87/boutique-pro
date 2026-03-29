import "dotenv/config";
import express, { type Request, Response, NextFunction } from "express";
import { setupAuth } from "./auth";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import path from "path";

const app = express();
const httpServer = createServer(app);

// Serve favicon
const faviconPath = path.join(process.cwd(), "client", "public", "favicon.png");
app.get("/favicon.png", (req, res) => {
  res.sendFile(faviconPath, (err) => {
    if (err) {
      res.status(404).send('Not found');
    }
  });
});
app.get("/favicon.ico", (req, res) => {
  res.status(404).send('Not found');
});

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

function hasConfiguredValue(value: string | undefined): boolean {
  return Boolean(value?.trim());
}

function logConfigurationWarnings() {
  if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_WEBHOOK_SECRET) {
    log(
      "STRIPE_WEBHOOK_SECRET is missing. Stripe checkout can open, but orders may remain pending_payment and paid-order testimonials will stay blocked until the webhook is configured.",
      "config",
    );
  }

  if (process.env.NODE_ENV === "production" && (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL)) {
    log(
      "Resend is not fully configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL to enable password reset emails in production.",
      "config",
    );
  }

  if (process.env.NODE_ENV === "production") {
    const hasGoogleClientId = hasConfiguredValue(process.env.GOOGLE_CLIENT_ID);
    const hasGoogleClientSecret = hasConfiguredValue(process.env.GOOGLE_CLIENT_SECRET);

    if (hasGoogleClientId !== hasGoogleClientSecret) {
      log(
        "Google OAuth is partially configured. Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, or remove both to disable Google login.",
        "config",
      );
    }

    if (!process.env.APP_URL) {
      log(
        "APP_URL is missing in production. Stripe redirects and absolute URLs may be incorrect.",
        "config",
      );
    } else if (/localhost|127\.0\.0\.1/i.test(process.env.APP_URL)) {
      log(
        `APP_URL is set to ${process.env.APP_URL}. Replace it with the public production URL before going live.`,
        "config",
      );
    }
  }
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  logConfigurationWarnings();

  log(`GOOGLE_CLIENT_ID: ${hasConfiguredValue(process.env.GOOGLE_CLIENT_ID) ? '[set]' : '[undefined]'}`);
  log(`GOOGLE_CLIENT_SECRET: ${hasConfiguredValue(process.env.GOOGLE_CLIENT_SECRET) ? '[set]' : '[undefined]'}`);
  await setupAuth(app);
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
