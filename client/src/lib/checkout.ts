import { api } from "@shared/routes";
import { getApiUrl } from "./api-base";

interface CheckoutItemInput {
  id: number;
  quantity: number;
}

export async function startStripeCheckout(items: CheckoutItemInput[]) {
  const res = await fetch(getApiUrl(api.checkout.createSession.path), {
    method: api.checkout.createSession.method,
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      items,
      successUrl: `${window.location.origin}/?checkout=success`,
      cancelUrl: `${window.location.origin}/?checkout=cancelled`,
    }),
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(payload?.message ?? "Le paiement Stripe est indisponible pour le moment.");
  }

  const parsed = api.checkout.createSession.responses[200].parse(payload);
  window.location.assign(parsed.url);
}