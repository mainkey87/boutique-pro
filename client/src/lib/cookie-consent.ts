export type CookieConsent = {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

export type CookieCategory = Exclude<keyof CookieConsent, "essential" | "updatedAt">;

export const COOKIE_CONSENT_STORAGE_KEY = "luxe_cookie_consent";
export const COOKIE_CONSENT_COOKIE_NAME = "cookie_consent";
export const OPEN_COOKIE_PREFERENCES_EVENT = "open-cookie-preferences";
export const COOKIE_CONSENT_UPDATED_EVENT = "cookie-consent-updated";
export const COOKIE_CONSENT_VERSION = "2026-03-29";

const CONSENT_MAX_AGE = 60 * 60 * 24 * 180;

function getCookieAttributes(maxAge: number) {
  const secure = typeof window !== "undefined" && window.location.protocol === "https:";
  return `Path=/; Max-Age=${maxAge}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

function readCookieValue(name: string) {
  if (typeof document === "undefined") {
    return null;
  }

  const prefix = `${name}=`;
  const entry = document.cookie
    .split("; ")
    .find((item) => item.startsWith(prefix));

  return entry ? entry.slice(prefix.length) : null;
}

export function getDefaultCookieConsent(): CookieConsent {
  return {
    essential: true,
    preferences: false,
    analytics: false,
    marketing: false,
    updatedAt: new Date().toISOString(),
  };
}

export function readCookieConsent(): CookieConsent | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) ?? readCookieValue(COOKIE_CONSENT_COOKIE_NAME);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<CookieConsent> & { version?: string };
    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent(consent: Omit<CookieConsent, "updatedAt"> & { updatedAt?: string }): CookieConsent {
  const normalized: CookieConsent = {
    essential: true,
    preferences: Boolean(consent.preferences),
    analytics: Boolean(consent.analytics),
    marketing: Boolean(consent.marketing),
    updatedAt: consent.updatedAt ?? new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(normalized));
    document.cookie = `${COOKIE_CONSENT_COOKIE_NAME}=${encodeURIComponent(JSON.stringify({
      essential: true,
      preferences: normalized.preferences,
      analytics: normalized.analytics,
      marketing: normalized.marketing,
      updatedAt: normalized.updatedAt,
      version: COOKIE_CONSENT_VERSION,
    }))}; ${getCookieAttributes(CONSENT_MAX_AGE)}`;

    if (!normalized.preferences) {
      removeManagedCookie("sidebar_state");
    }

    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_UPDATED_EVENT, { detail: normalized }));
  }

  return normalized;
}

export function canUseCookieCategory(category: CookieCategory) {
  const consent = readCookieConsent();
  return Boolean(consent?.[category]);
}

export function setManagedCookie(name: string, value: string, maxAge: number) {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${name}=${encodeURIComponent(value)}; ${getCookieAttributes(maxAge)}`;
}

export function removeManagedCookie(name: string) {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${name}=; ${getCookieAttributes(0)}`;
}

export function openCookiePreferences() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT));
}