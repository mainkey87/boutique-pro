import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type TestimonialResponse } from "@shared/routes";
import { getApiUrl } from "@/lib/api-base";

async function fetchTestimonials(): Promise<TestimonialResponse[]> {
  const response = await fetch(getApiUrl(api.testimonials.list.path), {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return api.testimonials.list.responses[200].parse(await response.json());
}

async function createTestimonial(input: {
  orderId?: number;
  displayName: string;
  rating: number;
  title: string;
  comment: string;
  serviceComment?: string;
  inconvenienceComment?: string;
  recommend: boolean;
}): Promise<TestimonialResponse> {
  const response = await fetch(getApiUrl(api.testimonials.create.path), {
    method: api.testimonials.create.method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const rawText = await response.text();
  const payload = rawText ? JSON.parse(rawText) : null;
  if (!response.ok) {
    throw new Error(payload?.message ?? `${response.status}: ${response.statusText}`);
  }

  if (!payload) {
    throw new Error("Le serveur a repondu sans details pour cet avis. Rechargez la page et reessayez.");
  }

  return api.testimonials.create.responses[200].parse(payload);
}

export function useTestimonials() {
  return useQuery<TestimonialResponse[]>({
    queryKey: [api.testimonials.list.path],
    queryFn: fetchTestimonials,
    staleTime: 1000 * 60,
  });
}

export function useCreateTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTestimonial,
    onSuccess: (testimonial) => {
      queryClient.setQueryData<TestimonialResponse[] | undefined>([api.testimonials.list.path], (current) => [testimonial, ...(current ?? [])]);
    },
  });
}