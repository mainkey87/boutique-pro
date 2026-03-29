import { useQuery } from "@tanstack/react-query";
import type { OrderResponse } from "@shared/routes";

async function fetchOrders(): Promise<OrderResponse[]> {
  const response = await fetch("/api/orders", {
    credentials: "include",
  });

  if (response.status === 401) {
    return [];
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

export function useOrders(enabled = true) {
  return useQuery<OrderResponse[]>({
    queryKey: ["/api/orders"],
    queryFn: fetchOrders,
    enabled,
    retry: false,
    staleTime: 1000 * 60,
  });
}