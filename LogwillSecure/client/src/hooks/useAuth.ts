import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache data
    queryFn: async () => {
      const res = await fetch("/api/auth/user", {
        credentials: "include",
        cache: "no-store", // Prevent browser caching
      });
      
      if (res.status === 401) {
        return null; // Not authenticated, return null instead of throwing
      }
      
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      
      return await res.json();
    },
  });

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
  };
}
