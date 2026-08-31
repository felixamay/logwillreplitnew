import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, CheckCircle2 } from "lucide-react";

interface SubscriptionGuardProps {
  children: React.ReactNode;
}

export function SubscriptionGuard({ children }: SubscriptionGuardProps) {
  const [, setLocation] = useLocation();
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(true);

  const { data: subscriptionData, isLoading, error } = useQuery<any>({
    queryKey: ["/api/subscription-status"],
  });

  useEffect(() => {
    if (!isLoading) {
      // Check for errors or no subscription
      if (error || !subscriptionData || subscriptionData.hasSubscription === false) {
        console.log("SubscriptionGuard: Redirecting to subscription page", { error, subscriptionData });
        setLocation("/subscription");
      } 
      // User has subscription but is pending approval
      else if (subscriptionData.requiresApproval === true) {
        console.log("SubscriptionGuard: Showing pending approval screen");
        setIsCheckingSubscription(false);
      } 
      // User has subscription and is approved (or approval not required)
      else if (subscriptionData.hasSubscription === true) {
        console.log("SubscriptionGuard: Access granted", subscriptionData);
        setIsCheckingSubscription(false);
      } 
      else {
        // Unexpected state, redirect to subscription page for safety
        console.log("SubscriptionGuard: Unexpected state, redirecting", subscriptionData);
        setLocation("/subscription");
      }
    }
  }, [subscriptionData, isLoading, error, setLocation]);

  if (isLoading || isCheckingSubscription === true && !subscriptionData?.requiresApproval) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying your subscription...</p>
        </div>
      </div>
    );
  }

  // User has paid but is awaiting admin approval
  if (subscriptionData?.requiresApproval === true) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full border-0 shadow-lg">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <CardTitle className="text-2xl">Pending Approval</CardTitle>
            <CardDescription className="text-base mt-2">
              Your payment has been received successfully
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-blue-900">Payment Confirmed</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Your subscription has been activated
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-yellow-900">Awaiting Admin Approval</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Our administrator will review and approve your account shortly. You'll receive an email notification once approved.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center pt-2">
              <p className="text-sm text-gray-600">
                This usually takes less than 24 hours
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
