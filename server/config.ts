const DEFAULT_FRONTEND_URL = "http://127.0.0.1:5000";

const DEVELOPMENT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5000",
  "http://127.0.0.1:5000",
];

export function hasConfiguredValue(value: string | undefined): boolean {
  return Boolean(value?.trim());
}

export function normalizeUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  return trimmed.replace(/\/$/, "");
}

function parseOrigins(value: string | undefined): string[] {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((origin) => normalizeUrl(origin) ?? "")
    .filter(Boolean);
}

export function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === "production";
}

export function getFrontendUrl(host?: string, protocol = "http"): string {
  return normalizeUrl(process.env.APP_URL) ?? (host ? `${protocol}://${host}` : DEFAULT_FRONTEND_URL);
}

export function getBackendUrl(host?: string, protocol = "http"): string {
  return normalizeUrl(process.env.BACKEND_URL) ?? getFrontendUrl(host, protocol);
}

export function getAssetBaseUrl(host?: string, protocol = "http"): string {
  return getFrontendUrl(host, protocol);
}

export function getAllowedOrigins(): string[] {
  const origins = new Set<string>();

  for (const origin of parseOrigins(process.env.CORS_ALLOWED_ORIGINS)) {
    origins.add(origin);
  }

  origins.add(getFrontendUrl());

  if (!isProductionEnvironment()) {
    for (const origin of DEVELOPMENT_ALLOWED_ORIGINS) {
      origins.add(origin);
    }
  }

  return Array.from(origins);
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "development-session-secret-change-me";
}

export function usesDefaultSessionSecret(): boolean {
  return !hasConfiguredValue(process.env.SESSION_SECRET) || process.env.SESSION_SECRET === "development-session-secret-change-me";
}

export function getGoogleOAuthConfig(): { clientId: string; clientSecret: string } | null {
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

export function getResendConfig(): {
  apiKey: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
} | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();

  if (!apiKey || !fromEmail) {
    return null;
  }

  return {
    apiKey,
    fromEmail,
    fromName: process.env.RESEND_FROM_NAME?.trim() || "LUXE",
    replyTo: process.env.RESEND_REPLY_TO?.trim() || undefined,
  };
}

export function getConfigurationWarnings(): string[] {
  const warnings: string[] = [];

  if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_WEBHOOK_SECRET) {
    warnings.push(
      "STRIPE_WEBHOOK_SECRET is missing. Stripe checkout can open, but orders may remain pending_payment and paid-order testimonials will stay blocked until the webhook is configured.",
    );
  }

  if (process.env.STRIPE_WEBHOOK_SECRET && !/^whsec_/i.test(process.env.STRIPE_WEBHOOK_SECRET)) {
    warnings.push(
      "STRIPE_WEBHOOK_SECRET does not look valid. Use the Stripe webhook signing secret that starts with whsec_, not the webhook URL.",
    );
  }

  if (isProductionEnvironment() && !getResendConfig()) {
    warnings.push(
      "Resend is not fully configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL to enable password reset emails in production.",
    );
  }

  if (isProductionEnvironment()) {
    const hasGoogleClientId = hasConfiguredValue(process.env.GOOGLE_CLIENT_ID);
    const hasGoogleClientSecret = hasConfiguredValue(process.env.GOOGLE_CLIENT_SECRET);

    if (hasGoogleClientId !== hasGoogleClientSecret) {
      warnings.push(
        "Google OAuth is partially configured. Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, or remove both to disable Google login.",
      );
    }

    if (usesDefaultSessionSecret()) {
      warnings.push(
        "SESSION_SECRET is missing or still using the development fallback. Set a strong random value before going live.",
      );
    }

    const frontendUrl = normalizeUrl(process.env.APP_URL);
    if (!frontendUrl) {
      warnings.push(
        "APP_URL is missing in production. Frontend redirects and password reset URLs may be incorrect.",
      );
    } else if (/localhost|127\.0\.0\.1/i.test(frontendUrl)) {
      warnings.push(`APP_URL is set to ${frontendUrl}. Replace it with the public production URL before going live.`);
    }

    const backendUrl = normalizeUrl(process.env.BACKEND_URL);
    if (!backendUrl) {
      warnings.push(
        "BACKEND_URL is missing in production. Set it when the API is hosted on a dedicated domain or subdomain.",
      );
    } else if (/localhost|127\.0\.0\.1/i.test(backendUrl)) {
      warnings.push(`BACKEND_URL is set to ${backendUrl}. Replace it with the public production API URL before going live.`);
    }

    if (!hasConfiguredValue(process.env.CORS_ALLOWED_ORIGINS) && frontendUrl && backendUrl && frontendUrl !== backendUrl) {
      warnings.push(
        "CORS_ALLOWED_ORIGINS is not set. Add your frontend origin explicitly when frontend and backend do not share the same public origin.",
      );
    }
  }

  return warnings;
}

export function getHealthSnapshot() {
  return {
    status: "ok",
    environment: process.env.NODE_ENV || "development",
    databaseConfigured: hasConfiguredValue(process.env.DATABASE_URL),
    stripeConfigured: hasConfiguredValue(process.env.STRIPE_SECRET_KEY),
    resendConfigured: getResendConfig() !== null,
    googleOAuthConfigured: getGoogleOAuthConfig() !== null,
  };
}