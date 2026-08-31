import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Wallet,
  TrendingUp,
  Plus,
  Trash2,
  FileText,
  CheckCircle,
  Clock,
  ArrowUpRight,
  Info,
  Coins
} from "lucide-react";

interface EthPurchase {
  id: number;
  amountUsd: string;
  amountEth: string;
  ethPriceUsd: string;
  walletAddress: string | null;
  note: string | null;
  willAssigned: boolean;
  status: string;
  createdAt: string;
}

const SIMULATED_ETH_PRICE = 3247.85;

function generateWalletAddress(): string {
  const chars = "0123456789abcdef";
  let addr = "0x";
  for (let i = 0; i < 40; i++) addr += chars[Math.floor(Math.random() * chars.length)];
  return addr;
}

export default function BlockchainWallet() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [usdAmount, setUsdAmount] = useState("");
  const [note, setNote] = useState("");

  const ethAmount = usdAmount ? (parseFloat(usdAmount) / SIMULATED_ETH_PRICE).toFixed(8) : "0.00000000";

  const { data: purchases = [], isLoading } = useQuery<EthPurchase[]>({
    queryKey: ["/api/blockchain-wallet/purchases"],
  });

  const { data: balance } = useQuery<{ totalEth: string; totalUsd: string; walletAddress: string }>({
    queryKey: ["/api/blockchain-wallet/balance"],
  });

  const buyMutation = useMutation({
    mutationFn: async (data: { amountUsd: string; amountEth: string; ethPriceUsd: string; note: string; walletAddress: string }) => {
      return await apiRequest("/api/blockchain-wallet/purchase", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-wallet/purchases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-wallet/balance"] });
      setIsDialogOpen(false);
      setUsdAmount("");
      setNote("");
      toast({ title: "Purchase Recorded", description: "Your ETH purchase has been saved to your estate wallet." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to record purchase.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => await apiRequest(`/api/blockchain-wallet/purchase/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-wallet/purchases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-wallet/balance"] });
      toast({ title: "Removed", description: "ETH purchase removed from your estate wallet." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to remove purchase.", variant: "destructive" });
    },
  });

  const toggleWillMutation = useMutation({
    mutationFn: async ({ id, willAssigned }: { id: number; willAssigned: boolean }) =>
      await apiRequest(`/api/blockchain-wallet/purchase/${id}/will-assign`, "PATCH", { willAssigned }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-wallet/purchases"] });
      toast({ title: "Updated", description: "Will assignment updated." });
    },
  });

  const handleBuy = () => {
    const usd = parseFloat(usdAmount);
    if (!usdAmount || isNaN(usd) || usd <= 0) {
      toast({ title: "Invalid Amount", description: "Please enter a valid USD amount.", variant: "destructive" });
      return;
    }
    const eth = (usd / SIMULATED_ETH_PRICE).toFixed(18);
    buyMutation.mutate({
      amountUsd: usd.toFixed(2),
      amountEth: eth,
      ethPriceUsd: SIMULATED_ETH_PRICE.toFixed(2),
      note: note.trim(),
      walletAddress: balance?.walletAddress || generateWalletAddress(),
    });
  };

  const formatCurrency = (val: string | number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val));

  const formatEth = (val: string | number) => `${parseFloat(String(val)).toFixed(8)} ETH`;

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-gray-500">Loading blockchain wallet...</div>;
  }

  const totalEth = parseFloat(balance?.totalEth || "0");
  const totalUsd = parseFloat(balance?.totalUsd || "0");
  const willAssignedCount = purchases.filter(p => p.willAssigned).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Coins className="h-7 w-7 text-blue-600" />
            Blockchain Wallet
          </h1>
          <p className="text-gray-500 text-sm mt-1">Buy and save Ethereum (ETH) as part of your estate plan</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Buy ETH
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-blue-600" />
                Purchase Ethereum
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-5 mt-2">
              {/* Price info */}
              <div className="flex items-center justify-between bg-blue-50 rounded-lg p-3">
                <div className="text-sm text-gray-600">Current ETH Price</div>
                <div className="font-semibold text-blue-700">{formatCurrency(SIMULATED_ETH_PRICE)}</div>
              </div>

              <div>
                <Label htmlFor="usd-amount">Amount in USD</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <Input
                    id="usd-amount"
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="100.00"
                    className="pl-7"
                    value={usdAmount}
                    onChange={(e) => setUsdAmount(e.target.value)}
                  />
                </div>
              </div>

              {usdAmount && parseFloat(usdAmount) > 0 && (
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="text-sm text-gray-500 mb-1">You will receive approximately</div>
                  <div className="text-2xl font-bold text-gray-900">{ethAmount} ETH</div>
                  <div className="text-sm text-gray-500 mt-1">≈ {formatCurrency(usdAmount)}</div>
                </div>
              )}

              <div>
                <Label htmlFor="eth-note">Note (Optional)</Label>
                <Textarea
                  id="eth-note"
                  placeholder="e.g. Estate savings for family trust..."
                  className="mt-1"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <Info className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-yellow-800">
                  This records your ETH purchase for estate planning purposes. ETH is saved to your estate wallet and can be designated in your will.
                </p>
              </div>

              <Button
                className="w-full"
                onClick={handleBuy}
                disabled={buyMutation.isPending || !usdAmount || parseFloat(usdAmount) <= 0}
              >
                {buyMutation.isPending ? "Processing..." : "Confirm Purchase"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-500">Total ETH Balance</div>
              <Wallet className="h-5 w-5 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{totalEth.toFixed(8)}</div>
            <div className="text-sm text-gray-500">ETH</div>
          </CardContent>
        </Card>
        <Card className="border-green-100 bg-gradient-to-br from-green-50 to-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-500">Total Value (USD)</div>
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalUsd)}</div>
            <div className="text-sm text-gray-500">at current price</div>
          </CardContent>
        </Card>
        <Card className="border-purple-100 bg-gradient-to-br from-purple-50 to-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-500">Will Assigned</div>
              <FileText className="h-5 w-5 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{willAssignedCount}</div>
            <div className="text-sm text-gray-500">of {purchases.length} purchases</div>
          </CardContent>
        </Card>
      </div>

      {/* Wallet Address */}
      {balance?.walletAddress && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Wallet className="h-5 w-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-gray-500 mb-0.5">Estate Wallet Address</div>
                <div className="font-mono text-sm text-gray-800 truncate">{balance.walletAddress}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transaction History */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Purchase History</h2>
        {purchases.length === 0 ? (
          <Card className="p-12 text-center">
            <Coins className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No ETH purchases yet</h3>
            <p className="text-gray-500 mb-4 text-sm">Buy Ethereum to save as part of your estate plan</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Buy Your First ETH
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {purchases.map((purchase) => (
              <Card key={purchase.id} className={`${purchase.willAssigned ? "border-purple-200 bg-purple-50/30" : ""}`}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${purchase.willAssigned ? "bg-purple-100" : "bg-blue-100"}`}>
                        <Coins className={`h-5 w-5 ${purchase.willAssigned ? "text-purple-600" : "text-blue-600"}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-900">{formatEth(purchase.amountEth)}</span>
                          <span className="text-sm text-gray-500">≈ {formatCurrency(purchase.amountUsd)}</span>
                          {purchase.willAssigned && (
                            <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                              <FileText className="h-3 w-3 mr-1" />
                              In Will
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          @ {formatCurrency(purchase.ethPriceUsd)}/ETH • {new Date(purchase.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                        </div>
                        {purchase.note && (
                          <div className="text-xs text-gray-500 mt-1 italic">"{purchase.note}"</div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        className={`text-xs ${purchase.willAssigned ? "border-purple-300 text-purple-700 hover:bg-purple-50" : "border-blue-300 text-blue-700 hover:bg-blue-50"}`}
                        onClick={() => toggleWillMutation.mutate({ id: purchase.id, willAssigned: !purchase.willAssigned })}
                        disabled={toggleWillMutation.isPending}
                      >
                        {purchase.willAssigned ? (
                          <><CheckCircle className="h-3 w-3 mr-1" />In Will</>
                        ) : (
                          <><FileText className="h-3 w-3 mr-1" />Add to Will</>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 px-2"
                        onClick={() => deleteMutation.mutate(purchase.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Info Box */}
      <Card className="border-blue-100 bg-blue-50">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-medium text-blue-900 mb-1">About Your Estate Blockchain Wallet</div>
              <p className="text-sm text-blue-800 leading-relaxed">
                ETH purchased here is recorded as part of your estate. You can designate individual purchases to be included in your will. Your beneficiaries will receive instructions on how to access the ETH as part of your estate distribution.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
