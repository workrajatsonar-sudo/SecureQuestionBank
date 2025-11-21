import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(!!localStorage.getItem("adminToken"));

  useEffect(() => {
    setIsAdminLoggedIn(!!localStorage.getItem("adminToken"));
  }, []);

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !isAdminLoggedIn, // Skip this query if admin is logged in
  });

  // If admin is logged in, return a fake admin user
  if (isAdminLoggedIn) {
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
