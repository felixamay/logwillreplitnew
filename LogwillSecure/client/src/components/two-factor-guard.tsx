import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";

interface TwoFactorGuardProps {
  children: React.ReactNode;
}

export function TwoFactorGuard({ children }: TwoFactorGuardProps) {
  const [location, setLocation] = useLocation();
  const skipEnforcement = import.meta.env.DEV;

  const { data: mfaSettings, isLoading } = useQuery<any>({
    queryKey: ["/api/auth/mfa-settings"],
    enabled: !skipEnforcement,
  });

  useEffect(() => {
    if (skipEnforcement || isLoading) return;

    const has2FA = (mfaSettings as any)?.isTwoFactorEnabled;

    if (!has2FA) {
      const allowedPaths = [
        '/two-factor-setup-required',
        '/logout',
        '/api/logout'
      ];
      
      if (!allowedPaths.includes(location)) {
        setLocation('/two-factor-setup-required');
      }
    }
  }, [skipEnforcement, mfaSettings, isLoading, location, setLocation]);

  // Production keeps mandatory 2FA. Local/Cursor can reach the rest of the app.
  if (skipEnforcement) {
    return <>{children}</>;
  }

  // Show loading state while checking
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Check if 2FA is enabled
  const has2FA = (mfaSettings as any)?.isTwoFactorEnabled;

  // If no 2FA, don't render children (redirect happens in useEffect)
  if (!has2FA) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // User has 2FA enabled, render protected content
  return <>{children}</>;
}
