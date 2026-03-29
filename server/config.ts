function normalizeUrl(url: string | undefined): string | null {
	const value = url?.trim();
	if (!value) {
		return null;
	}

	return value.replace(/\/$/, "");
}

function toOrigin(url: string | null): string | null {
	if (!url) {
		return null;
	}

	try {
		return new URL(url).origin;
	} catch {
		return null;
	}
}

function parseOriginList(value: string | undefined): string[] {
	const rawOrigins = value?.split(",") ?? [];
	const origins = rawOrigins
		.map((origin) => normalizeUrl(origin))
		.map((origin) => toOrigin(origin))
		.filter((origin): origin is string => Boolean(origin));

	return Array.from(new Set(origins));
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
	if (!value) {
		return fallback;
	}

	return /^(1|true|yes|on)$/i.test(value.trim());
}

export function getAppUrl(): string | null {
	return normalizeUrl(process.env.APP_URL);
}

export function getBackendUrl(): string | null {
	return normalizeUrl(process.env.BACKEND_URL);
}

export function getPublicAppUrl(): string {
	return getAppUrl() ?? "http://127.0.0.1:5000";
}

export function getPublicBackendUrl(): string {
	return getBackendUrl() ?? getPublicAppUrl();
}

export function getAppOrigin(): string | null {
	return toOrigin(getAppUrl());
}

export function getBackendOrigin(): string | null {
	return toOrigin(getBackendUrl());
}

export function getCorsAllowedOrigins(): string[] {
	const configuredOrigins = parseOriginList(process.env.CORS_ALLOWED_ORIGINS);
	const appOrigin = getAppOrigin();

	if (!appOrigin) {
		return configuredOrigins;
	}

	return Array.from(new Set([appOrigin, ...configuredOrigins]));
}

export function isSplitDeployment(): boolean {
	const appOrigin = getAppOrigin();
	const backendOrigin = getBackendOrigin();

	return Boolean(appOrigin && backendOrigin && appOrigin !== backendOrigin);
}

export function shouldServeStaticAssets(): boolean {
	return parseBoolean(process.env.SERVE_STATIC, false);
}

export function getSessionSameSite(): "lax" | "none" {
	return isSplitDeployment() ? "none" : "lax";
}
