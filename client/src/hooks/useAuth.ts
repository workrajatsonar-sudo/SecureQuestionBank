import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const hasAdminToken = typeof window !== 'undefined' && !!localStorage.getItem("adminToken");

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !hasAdminToken,
  });

  // If admin is logged in, return a fake admin user
  if (hasAdminToken) {
    return {
      user: { id: "admin", email: "admin@system", firstName: "Admin", lastName: "User", role: "admin", profileImageUrl: null, isActive: true, createdAt: new Date(), updatedAt: new Date() } as User,
      isLoading: false,
      isAuthenticated: true,
    };
  }

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
