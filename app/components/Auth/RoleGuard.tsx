"use client";

import React from "react";
import { useAuth, UserRole } from "../../contexts/AuthContext";
import { AlertTriangle } from "lucide-react";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showError?: boolean;
}

export function RoleGuard({
  allowedRoles,
  children,
  fallback,
  showError = false, // Changed default to false
}: RoleGuardProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null; // Don't show loading spinner for role checks
  }

  if (!user || !allowedRoles.includes(user.role)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    if (showError) {
      return (
        <div
          className="
            flex
            p-4
            text-sm text-amber-600
            bg-amber-50
            border border-amber-200 rounded-md
            items-center gap-2
          "
        >
          <AlertTriangle
            className="
              h-4 w-4
            "
          />
          <span>
            You need {allowedRoles.join(" or ")} role to access this feature.
          </span>
        </div>
      );
    }

    return null; // Hide the feature silently
  }

  return <>{children}</>;
}

// Helper hook for checking roles in components
export function useRole() {
  const { user } = useAuth();

  const hasRole = (roles: UserRole | UserRole[]) => {
    if (!user) return false;

    const rolesArray = Array.isArray(roles) ? roles : [roles];
    return rolesArray.includes(user.role);
  };

  const isAdmin = () => hasRole("admin");
  const isTranslator = () => hasRole("translator");

  return {
    hasRole,
    isAdmin,
    isTranslator,
    userRole: user?.role,
  };
}
