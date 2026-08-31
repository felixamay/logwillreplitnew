import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Gift,
  Copy,
  DollarSign,
  Users,
  CheckCircle,
  TrendingUp,
  Link as LinkIcon,
  Wallet,
  Clock,
  AlertCircle
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ReferralsPage() {
  const { toast } = useToast();
  const [payoutDialogOpen, setPayoutDialogOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");
  
  // Bank account fields
  const [bankAccountHolderName, setBankAccountHolderName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankRoutingNumber, setBankRoutingNumber] = useState("");
  const [bankName, setBankName] = useState("");
  
  // PayPal field
  const [paypalEmail, setPaypalEmail] = useState("");

  // Fetch referral stats
  const { data: stats, isLoading: statsLoading } = useQuery<any>({
    queryKey: ["/api/referrals"],
  });

  // Fetch commission history
  const { data: commissions, isLoading: commissionsLoading } = useQuery<any>({
    queryKey: ["/api/referrals/commissions"],
  });

  // Payout mutation
  const payoutMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/referrals/payout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to request payout");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payout Requested",
        description: "Your payout request has been submitted. Admin will process it soon.",
      });
      setPayoutDialogOpen(false);
      setPayoutAmount("");
      setBankAccountHolderName("");
      setBankAccountNumber("");
      setBankRoutingNumber("");
      setBankName("");
      setPaypalEmail("");
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/referrals/commissions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to request payout",
        variant: "destructive",
      });
    },
  });

  const copyReferralLink = () => {
    if ((stats as any)?.referralLink) {
      navigator.clipboard.writeText((stats as any).referralLink);
      toast({
        title: "Link Copied!",
        description: "Your referral link has been copied to clipboard.",
      });
    }
  };

  const handlePayoutRequest = () => {
    const amount = parseFloat(payoutAmount);
    
    if (!amount || amount < 25) {
      toast({
        title: "Invalid Amount",
        description: "Minimum payout amount is $25.",
        variant: "destructive",
      });
      return;
    }

    if (paymentMethod === 'bank_transfer') {
      if (!bankAccountHolderName.trim() || !bankAccountNumber.trim() || 
          !bankRoutingNumber.trim() || !bankName.trim()) {
        toast({
          title: "Missing Details",
          description: "Please provide all bank account details.",
          variant: "destructive",
        });
        return;
      }
    } else if (paymentMethod === 'paypal') {
      if (!paypalEmail.trim()) {
        toast({
          title: "Missing Details",
          description: "Please provide your PayPal email address.",
          variant: "destructive",
        });
        return;
      }
    }

    payoutMutation.mutate({
      amount,
      paymentMethod,
      bankAccountHolderName,
      bankAccountNumber,
      bankRoutingNumber,
      bankName,
      paypalEmail,
    });
  };

  if (statsLoading || commissionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalEarnings = (stats as any)?.totalEarnings || 0;
  const totalReferrals = (stats as any)?.totalReferrals || 0;
  const activeReferrals = (stats as any)?.activeReferrals || 0;
  const commissionsTotal = (commissions as any)?.total || 0;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Gift className="h-8 w-8 text-primary" />
          Referral Program
        </h1>
        <p className="text-gray-600">
          Earn 10% commission on every payment your referrals make - for life! 🎉
        </p>
      </div>

      {/* How It Works Banner */}
      <Alert className="border-blue-200 bg-blue-50">
        <TrendingUp className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>How it works:</strong> Share your unique link → Friend subscribes → You earn 10% every time they pay!
          <br />
          <span className="text-sm">
            Basic plan ($9/month) = $0.90/month per referral • Professional plan ($29/month) = $2.90/month per referral
          </span>
        </AlertDescription>
      </Alert>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalEarnings.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Available for payout</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReferrals}</div>
            <p className="text-xs text-muted-foreground">People you've referred</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Referrals</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeReferrals}</div>
            <p className="text-xs text-muted-foreground">Currently subscribed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${commissionsTotal.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">All-time earnings</p>
          </CardContent>
        </Card>
      </div>

      {/* Referral Link Card */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            Your Referral Link
          </CardTitle>
          <CardDescription>
            Share this link with friends and family to start earning commissions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={(stats as any)?.referralLink || "Loading..."}
              readOnly
              className="font-mono text-sm"
              data-testid="referral-link-input"
            />
            <Button
              onClick={copyReferralLink}
              variant="outline"
              className="flex-shrink-0"
              data-testid="copy-referral-link"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono">
              Your Code: {(stats as any)?.referralCode || "N/A"}
            </Badge>
            <span className="text-sm text-muted-foreground">
              People can also enter this code during signup
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Payout Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Request Payout
          </CardTitle>
          <CardDescription>
            Withdraw your earned commissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Dialog open={payoutDialogOpen} onOpenChange={setPayoutDialogOpen}>
            <DialogTrigger asChild>
              <Button
                disabled={totalEarnings < 25}
                className="w-full sm:w-auto"
                data-testid="request-payout-button"
              >
                <Wallet className="h-4 w-4 mr-2" />
                Request Payout (${totalEarnings.toFixed(2)} available)
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Request Payout</DialogTitle>
                <DialogDescription>
                  Minimum payout is $25. Admin will process within 3-5 business days.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {totalEarnings < 25 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You need at least $25 in earnings to request a payout. Current balance: ${totalEarnings.toFixed(2)}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="25"
                    max={totalEarnings}
                    placeholder="25.00"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    data-testid="payout-amount-input"
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum: $25.00 • Maximum: ${totalEarnings.toFixed(2)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment-method">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger id="payment-method" data-testid="payment-method-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {paymentMethod === 'bank_transfer' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="bank-holder-name">Account Holder Name</Label>
                      <Input
                        id="bank-holder-name"
                        placeholder="John Doe"
                        value={bankAccountHolderName}
                        onChange={(e) => setBankAccountHolderName(e.target.value)}
                        data-testid="bank-holder-name-input"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bank-account-number">Account Number</Label>
                      <Input
                        id="bank-account-number"
                        placeholder="123456789"
                        value={bankAccountNumber}
                        onChange={(e) => setBankAccountNumber(e.target.value)}
                        data-testid="bank-account-number-input"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bank-routing-number">Routing Number (ABA)</Label>
                      <Input
                        id="bank-routing-number"
                        placeholder="021000021"
                        value={bankRoutingNumber}
                        onChange={(e) => setBankRoutingNumber(e.target.value)}
                        data-testid="bank-routing-number-input"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bank-name">Bank Name</Label>
                      <Input
                        id="bank-name"
                        placeholder="Wells Fargo"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        data-testid="bank-name-input"
                      />
                    </div>
                  </>
                )}

                {paymentMethod === 'paypal' && (
                  <div className="space-y-2">
                    <Label htmlFor="paypal-email">PayPal Email Address</Label>
                    <Input
                      id="paypal-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      data-testid="paypal-email-input"
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter the email associated with your PayPal account
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setPayoutDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePayoutRequest}
                  disabled={payoutMutation.isPending}
                  data-testid="submit-payout-button"
                >
                  {payoutMutation.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Commission History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Commission History
          </CardTitle>
          <CardDescription>
            All your earned commissions from referrals
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!(commissions as any)?.commissions?.length ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No commissions yet. Start referring friends to earn!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(commissions as any).commissions.map((commission: any) => (
                <div
                  key={commission.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  data-testid={`commission-${commission.id}`}
                >
                  <div className="space-y-1">
                    <p className="font-medium">
                      ${commission.commissionAmount} commission
                    </p>
                    <p className="text-sm text-muted-foreground">
                      From ${commission.paymentAmount} payment • {commission.commissionRate}% rate
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(commission.paymentDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <Badge variant={commission.status === 'pending' ? 'secondary' : 'default'}>
                    {commission.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Referrals List */}
      {(stats as any)?.referrals && (stats as any).referrals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Your Referrals
            </CardTitle>
            <CardDescription>
              People who signed up using your referral link
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(stats as any).referrals.map((referral: any) => (
                <div
                  key={referral.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                  data-testid={`referral-${referral.id}`}
                >
                  <div className="space-y-1">
                    <p className="font-medium">
                      Referral #{referral.id}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Joined {new Date(referral.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant={referral.status === 'active' ? 'default' : 'secondary'}>
                      {referral.status}
                    </Badge>
                    <p className="text-sm text-muted-foreground mt-1">
                      Earned: ${referral.totalEarnings}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
