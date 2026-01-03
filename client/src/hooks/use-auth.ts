import { useQuery, useQueryClient } from "@tanstack/react-query";

interface User {
  id: string;
  email: string | null;
  displayName: string | null;
  profileImage: string | null;
  provider: string;
}

interface AuthResponse {
  user: User | null;
}

async function fetchCurrentUser(): Promise<AuthResponse> {
  const response = await fetch("/api/auth/me");
  if (!response.ok) {
    return { user: null };
  }
  return response.json();
}

export function useAuth() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchCurrentUser,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    queryClient.invalidateQueries({ queryKey: ["auth"] });
  };

  return {
    user: data?.user ?? null,
    isLoading,
    isLoggedIn: !!data?.user,
    logout,
  };
}
