import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Users, CheckCircle, Loader2 } from "lucide-react";

const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY as string | undefined;
const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

const CheckoutForm = ({ planName, planPrice, billingPeriod }: { planName: string; planPrice: string; billingPeriod: "monthly" | "yearly" }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/subscription?success=true`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  }

  const getPlanIcon = (plan: string) => {
    switch (plan) {
      case 'free': return <CheckCircle className="h-8 w-8 text-gray-600" />;
      case 'basic': return <Crown className="h-8 w-8 text-blue-600" />;
      case 'family': return <Users className="h-8 w-8 text-purple-600" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            {getPlanIcon(planName)}
            <div>
              <CardTitle className="text-2xl capitalize">{planName} Plan</CardTitle>
              <CardDescription className="text-lg font-semibold text-primary mt-1">
                {planPrice}/{billingPeriod === "monthly" ? "month" : "year"}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Billing Details</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>• Billed {billingPeriod === "yearly" ? "yearly" : "monthly"}</p>
              {billingPeriod === "yearly" && <p>• Save 2 months compared to monthly</p>}
              <p>• Cancel anytime</p>
              <p>• Secure payment via Stripe</p>
              <p>• Instant activation</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Information</CardTitle>
          <CardDescription>Enter your payment details securely</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <PaymentElement />
            <Button 
              type="submit" 
              className="w-full" 
              disabled={!stripe || isProcessing}
              data-testid="button-submit-payment"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Subscribe to ${planName.charAt(0).toUpperCase() + planName.slice(1)}`
              )}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              By subscribing, you agree to our terms of service and privacy policy
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default function Checkout() {
  const [location] = useLocation();
  const [, setLocationPath] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState("");
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const { toast } = useToast();

  if (!stripePromise) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Payments not configured</CardTitle>
            <CardDescription>
              Set VITE_STRIPE_PUBLIC_KEY and STRIPE_SECRET_KEY to enable checkout. The rest of the app works without them.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocationPath("/subscription")}>Back to plans</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  useEffect(() => {
    // Use window.location.search to get query parameters since wouter's useLocation doesn't include them
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    const period = (params.get('period') || 'monthly') as "monthly" | "yearly";
    
    if (!plan) {
      toast({
        title: "No Plan Selected",
        description: "Please select a plan first",
        variant: "destructive",
      });
      setLocationPath('/subscription');
      return;
    }

    setPlanName(plan);
    setBillingPeriod(period);
    
    const priceMap: Record<string, { monthly: string; yearly: string }> = {
      'free': { monthly: '$0', yearly: '$0' },
      'basic': { monthly: '$3', yearly: '$30' },
      'family': { monthly: '$9.99', yearly: '$99.90' },
    };
    const price = priceMap[plan]?.[period] || '$0';
    setPlanPrice(price);

    apiRequest("/api/create-subscription", "POST", { planName: plan, billingPeriod: period })
      .then(async (response) => {
        const data = await response.json();
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else if (data.message) {
          // No payment required (e.g., already on plan or free upgrade)
          toast({
            title: "Plan Updated",
            description: data.message,
          });
          setTimeout(() => setLocationPath('/subscription'), 2000);
        } else {
          toast({
            title: "Subscription Created",
            description: "Your plan has been updated successfully",
          });
          setTimeout(() => setLocationPath('/subscription'), 2000);
        }
      })
      .catch((error: Error) => {
        toast({
          title: "Subscription Error",
          description: error.message || "Failed to create subscription",
          variant: "destructive",
        });
        setLocationPath('/subscription');
      });
  }, [location, setLocationPath, toast]);

  if (!clientSecret) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium">Setting up your subscription...</p>
            <p className="text-sm text-muted-foreground mt-2">Please wait</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Complete Your Subscription</h1>
          <p className="text-lg text-muted-foreground">
            Secure checkout powered by Stripe
          </p>
        </div>

        <Elements 
          stripe={stripePromise} 
          options={{ 
            clientSecret,
            appearance: {
              theme: 'stripe',
              variables: {
                colorPrimary: '#3b82f6',
              }
            }
          }}
        >
          <CheckoutForm planName={planName} planPrice={planPrice} billingPeriod={billingPeriod} />
        </Elements>
      </div>
    </div>
  );
}
