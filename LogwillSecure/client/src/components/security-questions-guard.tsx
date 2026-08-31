import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

interface SecurityQuestionsGuardProps {
  children: React.ReactNode;
}

export function SecurityQuestionsGuard({ children }: SecurityQuestionsGuardProps) {
  const [, navigate] = useLocation();
  const skipEnforcement = import.meta.env.DEV;

  const { data: status, isLoading } = useQuery<{ hasSecurityQuestions: boolean }>({
    queryKey: ["/api/security-questions/status"],
    enabled: !skipEnforcement,
  });

  useEffect(() => {
    if (skipEnforcement) return;
    if (!isLoading && status && !status.hasSecurityQuestions) {
      navigate("/security-questions-setup");
    }
  }, [skipEnforcement, status, isLoading, navigate]);

  if (skipEnforcement) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Checking account setup...</p>
        </div>
      </div>
    );
  }

  if (!status?.hasSecurityQuestions) {
    return null;
  }

  return <>{children}</>;
}
