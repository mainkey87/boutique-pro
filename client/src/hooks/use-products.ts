import { useQuery } from "@tanstack/react-query";
import { api, buildUrl, type ProductResponse, type CollectionResponse } from "@shared/routes";
import { getApiBaseUrl, getApiUrl } from "@/lib/api-base";

export function useProducts(category?: string, isFeatured?: boolean) {
  return useQuery({
    queryKey: [api.products.list.path, category, isFeatured],
    queryFn: async () => {
      const url = new URL(api.products.list.path, `${getApiBaseUrl()}/`);
      if (category) url.searchParams.append("category", category);
      if (isFeatured) url.searchParams.append("isFeatured", "true");
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch products");
      return api.products.list.responses[200].parse(await res.json());
    },
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: [api.products.get.path, id],
    queryFn: async () => {
      const url = getApiUrl(buildUrl(api.products.get.path, { id }));
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch product");
      return api.products.get.responses[200].parse(await res.json());
    },
  });
}

export function useCollections() {
  return useQuery({
    queryKey: [api.collections.list.path],
    queryFn: async () => {
      const res = await fetch(getApiUrl(api.collections.list.path), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch collections");
      return api.collections.list.responses[200].parse(await res.json());
    },
  });
}

export function useCollection(slug: string) {
  return useQuery({
    queryKey: [api.collections.get.path, slug],
    queryFn: async () => {
      const url = getApiUrl(buildUrl(api.collections.get.path, { slug }));
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch collection");
      return api.collections.get.responses[200].parse(await res.json());
    },
  });
}
