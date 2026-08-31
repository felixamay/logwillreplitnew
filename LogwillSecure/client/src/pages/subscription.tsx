import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Crown, Users, Zap, Star, AlertTriangle, Calendar, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Subscription() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");

  const currentPlan = user?.subscriptionPlan || null;

  const plans = [
    {
      id: "basic",
      name: "Basic",
      monthlyPrice: "$3",
      yearlyPrice: "$30",
      description: "Estate Protection membership benefits",
      features: [
        "Secure will creation",
        "Beneficiary management",
        "Asset organization",
        "Security protection",
        "Up to 3 will instructions",
        "Up to 5 beneficiaries",
        "Biometric authentication & 2FA"
      ],
      icon: Zap,
      color: "blue",
      buttonText: currentPlan === "basic" ? "Current Plan" : "Upgrade to Basic",
      popular: true,
      savings: billingPeriod === "yearly" ? "Save 2 months" : null
    },
    {
      id: "family",
      name: "Family",
      monthlyPrice: "$9.99",
      yearlyPrice: "$99.90",
      description: "Advanced Estate Protection membership",
      features: [
        "Unlimited beneficiaries",
        "Digital legacy management",
        "Legacy messages",
        "Trust organization",
        "Video wills",
        "Advanced analytics",
        "Premium support"
      ],
      icon: Users,
      color: "purple",
      buttonText: currentPlan === "family" ? "Current Plan" : "Upgrade to Family",
      popular: false,
      savings: billingPeriod === "yearly" ? "Save 2 months" : null
    }
  ];

  const currentPlanData = plans.find(plan => plan.id === currentPlan);

  const handlePlanChange = (planId: string) => {
    const selectedPlan = plans.find(plan => plan.id === planId);
    const planName = selectedPlan?.name || planId;
    
    if (planId === currentPlan) {
      toast({
        title: "Current Plan",
        description: `You're already on the ${planName} plan.`,
      });
      return;
    }
    
    setLocation(`/checkout?plan=${planId}&period=${billingPeriod}`);
  };

  const cancelSubscriptionMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/subscription/cancel", "POST");
    },
    onSuccess: () => {
      toast({
        title: "Subscription Cancelled",
        description: "Your subscription will remain active until the end of your billing period.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/subscription-status"] });
      setShowCancelDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Cancellation Failed",
        description: error.message || "Unable to cancel subscription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCancelSubscription = () => {
    cancelSubscriptionMutation.mutate();
  };

  const getPlanColor = (color: string) => {
    switch (color) {
      case "blue": return "border-blue-300 bg-blue-50";
      case "purple": return "border-purple-300 bg-purple-50";
      case "gray": return "border-gray-300 bg-gray-50";
      default: return "border-gray-200";
    }
  };

  const getIconColor = (color: string) => {
    switch (color) {
      case "blue": return "text-blue-600";
      case "purple": return "text-purple-600";
      case "gray": return "text-gray-600";
      default: return "text-gray-600";
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Subscription</h1>
        <p className="text-gray-600">Manage your subscription plan and features</p>
      </div>

      {/* Current Plan Status - Only show if user has an active subscription */}
      {currentPlan && currentPlanData && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Current Subscription</CardTitle>
            <CardDescription>Your active plan and usage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-full ${getPlanColor(currentPlanData.color)}`}>
                  <currentPlanData.icon className={`h-6 w-6 ${getIconColor(currentPlanData.color)}`} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    {currentPlanData.name} Plan
                    {currentPlanData.popular && (
                      <Badge variant="secondary" className="ml-2">
                        <Star className="h-3 w-3 mr-1" />
                        Popular
                      </Badge>
                    )}
                  </h3>
                  <p className="text-gray-600">{currentPlanData.description}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {currentPlanData.monthlyPrice}/month • Renews automatically
                  </p>
                </div>
              </div>
              <div className="text-right">
                <Badge variant="outline" className="text-green-600 border-green-600">
                  Active
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Subscription Message - Show when user has no active plan */}
      {!currentPlan && (
        <Card className="mb-8 border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-full bg-orange-100">
                <Crown className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">No Active Subscription</h3>
                <p className="text-gray-600">Choose a plan below to get started with Logwill</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manage Subscription - Only show if user has an active subscription */}
      {currentPlan && currentPlanData && (
        <Card className="mb-8 border-l-4 border-red-500">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-6 w-6 text-red-500" />
              <div>
                <CardTitle>Manage Subscription</CardTitle>
                <CardDescription>
                  Update your payment method or cancel your subscription
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Payment Method Section */}
              <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CreditCard className="h-5 w-5 text-gray-600" />
                  <div>
                    <h4 className="font-medium text-gray-900">Payment Method</h4>
                    <p className="text-sm text-gray-600">Manage your billing information</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Update Payment
                </Button>
              </div>

              {/* Next Billing Date */}
              {user?.currentPeriodEnd && (
                <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-gray-600" />
                    <div>
                      <h4 className="font-medium text-gray-900">Next Billing Date</h4>
                      <p className="text-sm text-gray-600">
                        {new Date(user.currentPeriodEnd).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    Auto-renew
                  </Badge>
                </div>
              )}

              {/* Cancel Subscription Section */}
              <div className="pt-4 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-2">Cancel Subscription</h4>
                <p className="text-sm text-gray-600 mb-4">
                  You can cancel your subscription anytime. You'll continue to have access to all features until the end of your current billing period.
                </p>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <h5 className="font-medium text-yellow-900 text-sm mb-2">
                    What happens when you cancel?
                  </h5>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• Your subscription remains active until {user?.currentPeriodEnd ? new Date(user.currentPeriodEnd).toLocaleDateString() : 'the end of your billing period'}</li>
                    <li>• You won't be charged again</li>
                    <li>• After the period ends, you'll lose access to premium features</li>
                    <li>• Your data will be preserved and you can resubscribe anytime</li>
                  </ul>
                </div>
                <Button 
                  variant="destructive"
                  onClick={() => setShowCancelDialog(true)}
                  disabled={cancelSubscriptionMutation.isPending}
                  data-testid="button-cancel-subscription"
                >
                  {cancelSubscriptionMutation.isPending ? "Cancelling..." : "Cancel Subscription"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Period Toggle */}
      <div className="mb-8 flex justify-center">
        <div className="inline-flex items-center bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setBillingPeriod("monthly")}
            className={`px-6 py-2 rounded-md font-medium transition-all ${
              billingPeriod === "monthly"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
            data-testid="button-billing-monthly"
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingPeriod("yearly")}
            className={`px-6 py-2 rounded-md font-medium transition-all ${
              billingPeriod === "yearly"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
            data-testid="button-billing-yearly"
          >
            Yearly
            <Badge className="ml-2 bg-green-600 text-white">Save 2 months</Badge>
          </button>
        </div>
      </div>

      {/* Plan Comparison */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Available Plans</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${plan.popular ? 'border-primary border-2' : 'border-2 border-gray-200'} ${currentPlan === plan.id ? getPlanColor(plan.color) : ''}`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <Badge className="bg-primary text-white">
                    <Star className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <div className={`mx-auto p-3 rounded-full ${getPlanColor(plan.color)} mb-4`}>
                  <plan.icon className={`h-8 w-8 ${getIconColor(plan.color)}`} />
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-gray-900">
                    {billingPeriod === "monthly" ? plan.monthlyPrice : plan.yearlyPrice}
                  </span>
                  <span className="text-gray-600">/{billingPeriod === "monthly" ? "month" : "year"}</span>
                </div>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  className="w-full" 
                  variant={currentPlan === plan.id ? "outline" : plan.popular ? "default" : "outline"}
                  disabled={currentPlan === plan.id}
                  onClick={() => handlePlanChange(plan.id)}
                >
                  {currentPlan === plan.id ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Current Plan
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      {plan.buttonText}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Social Protect Section */}
      <div className="mb-8">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg">Social Protect</CardTitle>
                <p className="text-sm text-gray-600 mt-1">Available as an additional protection service</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 mb-4">Members receive access to the following support services, subject to eligibility, verification, membership limits, and terms and conditions:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {[
                "Account protection resources",
                "Legal support access",
                "Platform dispute assistance",
                "Creator protection services"
              ].map((benefit, index) => (
                <div key={index} className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                  {benefit}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500">
              Benefits are subject to eligibility, verification, membership limits, and terms and conditions.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Usage Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Statistics</CardTitle>
          <CardDescription>Your current usage against plan limits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Document Storage</span>
                <span className="text-sm text-gray-900">450 MB / 1 GB</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Beneficiaries</span>
                <span className="text-sm text-gray-900">3 / 5</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Properties</span>
                <span className="text-sm text-gray-900">2 / Unlimited</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '20%' }}></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cancel Subscription Confirmation Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Cancel Subscription?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>
                Are you sure you want to cancel your subscription? This action cannot be undone.
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-900 font-medium mb-2">
                  After cancellation:
                </p>
                <ul className="text-sm text-yellow-800 space-y-1">
                  <li>✓ You'll keep access until {user?.currentPeriodEnd ? new Date(user.currentPeriodEnd).toLocaleDateString() : 'your billing period ends'}</li>
                  <li>✓ No future charges will be made</li>
                  <li>✓ Your data will be preserved</li>
                  <li>✓ You can resubscribe anytime</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelSubscriptionMutation.isPending}>
              Keep Subscription
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelSubscription}
              disabled={cancelSubscriptionMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
              data-testid="button-confirm-cancel"
            >
              {cancelSubscriptionMutation.isPending ? "Cancelling..." : "Yes, Cancel Subscription"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
