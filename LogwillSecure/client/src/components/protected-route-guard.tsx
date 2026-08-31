import { SubscriptionGuard } from "./subscription-guard";
import { TwoFactorGuard } from "./two-factor-guard";
import { SecurityQuestionsGuard } from "./security-questions-guard";

interface ProtectedRouteGuardProps {
  children: React.ReactNode;
}

export function ProtectedRouteGuard({ children }: ProtectedRouteGuardProps) {
  return (
    <SubscriptionGuard>
      <TwoFactorGuard>
        <SecurityQuestionsGuard>
          {children}
        </SecurityQuestionsGuard>
      </TwoFactorGuard>
    </SubscriptionGuard>
  );
}
