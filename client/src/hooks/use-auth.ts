import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ForgotPasswordResponse, type PublicUserResponse } from "@shared/routes";
import { getApiUrl } from "@/lib/api-base";

type User = PublicUserResponse;

async function fetchUser(): Promise<User | null> {
  const response = await fetch(getApiUrl(api.auth.user.path), {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

async function authenticate(path: string, body: Record<string, string>): Promise<User> {
  const response = await fetch(getApiUrl(path), {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message ?? `${response.status}: ${response.statusText}`);
  }

  return payload;
}

async function postJson<T>(path: string, body: Record<string, string>): Promise<T> {
  const response = await fetch(getApiUrl(path), {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message ?? `${response.status}: ${response.statusText}`);
  }

  return payload;
}

async function logout(): Promise<void> {
  const response = await fetch(getApiUrl(api.auth.logout.path), {
    method: api.auth.logout.method,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: [api.auth.user.path],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const loginMutation = useMutation({
    mutationFn: (body: { email: string; password: string }) => authenticate(api.auth.login.path, body),
    onSuccess: (authenticatedUser) => {
      queryClient.setQueryData([api.auth.user.path], authenticatedUser);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (body: { email: string; password: string; firstName: string; lastName: string }) =>
      authenticate(api.auth.register.path, body),
    onSuccess: (authenticatedUser) => {
      queryClient.setQueryData([api.auth.user.path], authenticatedUser);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData([api.auth.user.path], null);
      queryClient.removeQueries({ queryKey: ["/api/orders"] });
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: (body: { email: string }) => postJson<ForgotPasswordResponse>(api.auth.forgotPassword.path, body),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (body: { token: string; password: string }) => postJson<{ success: true }>(api.auth.resetPassword.path, body),
  });

  const loginWithGoogle = (returnTo = "/account") => {
    window.location.href = `${getApiUrl(api.auth.google.path)}?returnTo=${encodeURIComponent(returnTo)}`;
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    loginWithGoogle,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    requestPasswordReset: forgotPasswordMutation.mutateAsync,
    isRequestingPasswordReset: forgotPasswordMutation.isPending,
    resetPassword: resetPasswordMutation.mutateAsync,
    isResettingPassword: resetPasswordMutation.isPending,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
