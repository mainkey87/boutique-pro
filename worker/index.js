import {
  fallbackCollections,
  fallbackProducts,
  fallbackTestimonials,
} from "./fallback-data.js";

// Cloudflare Worker — serves static assets and proxies API calls to the backend.

function getBackendOrigin(env) {
  const origin = env.BACKEND_ORIGIN?.trim();

  if (!origin) {
    return null;
  }

  return origin.replace(/\/$/, "");
}

async function proxyToBackend(request, env) {
  const backendOrigin = getBackendOrigin(env);
  if (!backendOrigin) {
    throw new Error("BACKEND_ORIGIN is not configured");
  }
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

function jsonResponse(body, status = 200, cacheControl = "public, max-age=300") {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": cacheControl,
    },
  });
}

function notFoundResponse(message) {
  return jsonResponse({ message }, 404);
}

function handleFallbackApi(request) {
  const url = new URL(request.url);
  const { pathname, searchParams } = url;

  if (request.method === "GET" && pathname === "/api/auth/user") {
    return jsonResponse({ message: "Unauthorized" }, 401, "no-store");
  }

  if (request.method === "GET" && pathname === "/api/auth/customer-profile") {
    return jsonResponse({ message: "Unauthorized" }, 401, "no-store");
  }

  if (request.method === "GET" && pathname === "/api/orders") {
    return jsonResponse({ message: "Unauthorized" }, 401, "no-store");
  }

  if (request.method === "POST" && pathname === "/api/auth/logout") {
    return jsonResponse({ success: true }, 200, "no-store");
  }

  if (request.method === "GET" && pathname === "/api/products") {
    const category = searchParams.get("category");
    const isFeatured = searchParams.get("isFeatured") === "true";

    let products = fallbackProducts;

    if (category) {
      products = products.filter((product) => product.category === category);
    }

    if (isFeatured) {
      products = products.filter((product) => product.isFeatured);
    }

    return jsonResponse(products);
  }

  if (request.method === "GET" && pathname.startsWith("/api/products/")) {
    const id = Number(pathname.split("/").pop());
    const product = fallbackProducts.find((entry) => entry.id === id);

    if (!product) {
      return notFoundResponse("Produit introuvable");
    }

    return jsonResponse(product);
  }

  if (request.method === "GET" && pathname === "/api/collections") {
    return jsonResponse(fallbackCollections);
  }

  if (request.method === "GET" && pathname.startsWith("/api/collections/")) {
    const slug = pathname.split("/").pop();
    const collection = fallbackCollections.find((entry) => entry.slug === slug);

    if (!collection) {
      return notFoundResponse("Collection not found");
    }

    return jsonResponse(collection);
  }

  if (request.method === "GET" && pathname === "/api/testimonials") {
    return jsonResponse(fallbackTestimonials);
  }

  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith("/api/") || pathname === "/api") {
      if (!getBackendOrigin(env)) {
        const fallbackResponse = handleFallbackApi(request);

        if (fallbackResponse) {
          return fallbackResponse;
        }

        return jsonResponse({
          message: "Backend is not configured for this environment",
        }, 503, "no-store");
      }

      try {
        return await proxyToBackend(request, env);
      } catch (error) {
        return jsonResponse({
          message: error instanceof Error ? error.message : "Backend proxy failed",
        }, 502, "no-store");
      }
    }

    return env.ASSETS.fetch(request);
  },
};
