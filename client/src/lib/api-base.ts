function normalizeUrl(url: string | undefined): string | null {
  const value = url?.trim();
  if (!value) {
    return null;
  }

  return value.replace(/\/$/, "");
}

export function getApiBaseUrl(): string {
  return normalizeUrl(import.meta.env.VITE_API_BASE_URL) ?? window.location.origin;
}

export function getApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return new URL(path, `${getApiBaseUrl()}/`).toString();
}
