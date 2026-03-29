// Cloudflare Worker — serves static assets and proxies API calls to the backend.

function getBackendOrigin(env) {
  const origin = env.BACKEND_ORIGIN?.trim();
  if (!origin) {
    throw new Error("BACKEND_ORIGIN is not configured");
  }

  return origin.replace(/\/$/, "");
}

async function proxyToBackend(request, env) {
  const backendOrigin = getBackendOrigin(env);
  const url = new URL(request.url);
  const targetUrl = new URL(`${backendOrigin}${url.pathname}${url.search}`);

  const headers = new Headers(request.headers);
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.replace(":", ""));

  return fetch(new Request(targetUrl.toString(), {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
    redirect: "manual",
  }));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith("/api/") || pathname === "/api") {
      try {
        return await proxyToBackend(request, env);
      } catch (error) {
        return new Response(JSON.stringify({
          message: error instanceof Error ? error.message : "Backend proxy failed",
        }), {
          status: 502,
          headers: {
            "Content-Type": "application/json",
          },
        });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
