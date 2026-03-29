import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { CustomerProfileResponse, CustomerProfileUpdateInput } from "@shared/schema";
import { getApiUrl } from "@/lib/api-base";

async function fetchCustomerProfile(): Promise<CustomerProfileResponse | null> {
  const response = await fetch(getApiUrl(api.auth.customerProfile.path), {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return api.auth.customerProfile.responses[200].parse(await response.json());
}

async function updateCustomerProfile(input: CustomerProfileUpdateInput): Promise<CustomerProfileResponse> {
  const response = await fetch(getApiUrl(api.auth.updateCustomerProfile.path), {
    method: api.auth.updateCustomerProfile.method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message ?? `${response.status}: ${response.statusText}`);
  }

  return api.auth.updateCustomerProfile.responses[200].parse(payload);
}

export function isCustomerProfileComplete(profile: CustomerProfileResponse | null | undefined) {
  return Boolean(
    profile?.phone &&
    profile?.addressLine1 &&
    profile?.city &&
    profile?.postalCode &&
    profile?.country
  );
}

export function useCustomerProfile(enabled = true) {
  const queryClient = useQueryClient();

  const query = useQuery<CustomerProfileResponse | null>({
    queryKey: [api.auth.customerProfile.path],
    queryFn: fetchCustomerProfile,
    enabled,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const mutation = useMutation({
    mutationFn: updateCustomerProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData([api.auth.customerProfile.path], profile);
    },
  });

  return {
    ...query,
    saveCustomerProfile: mutation.mutateAsync,
    isSaving: mutation.isPending,
    isComplete: isCustomerProfileComplete(query.data),
  };
}