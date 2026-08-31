import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Bitcoin, RefreshCw, Trash2, Wallet } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const cryptoWalletSchema = z.object({
  walletName: z.string().min(1, "Wallet name is required"),
  walletType: z.enum(["hot", "cold", "exchange", "defi"]),
  blockchain: z.enum(["bitcoin", "ethereum", "solana", "polygon", "binance", "other"]),
  walletAddress: z.string().optional(),
  balance: z.string().optional(),
  balanceUsd: z.string().optional(),
});

interface CryptoWallet {
  id: number;
  walletName: string;
  walletType: string;
  blockchain: string;
  walletAddress?: string;
  balance: string;
  balanceUsd: string;
  isActive: boolean;
  lastSynced: string;
  createdAt: string;
}

export default function Cryptocurrency() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: wallets = [], isLoading } = useQuery<CryptoWallet[]>({
    queryKey: ['/api/crypto-wallets'],
  });

  const form = useForm<z.infer<typeof cryptoWalletSchema>>({
    resolver: zodResolver(cryptoWalletSchema),
    defaultValues: {
      walletName: "",
      walletType: "hot",
      blockchain: "bitcoin",
      walletAddress: "",
      balance: "",
      balanceUsd: "",
    },
  });

  const createWalletMutation = useMutation({
    mutationFn: async (data: z.infer<typeof cryptoWalletSchema>) => {
      return await apiRequest('/api/crypto-wallets', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crypto-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Crypto wallet added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add crypto wallet",
        variant: "destructive",
      });
    },
  });

  const deleteWalletMutation = useMutation({
    mutationFn: async (walletId: number) => {
      return await apiRequest(`/api/crypto-wallets/${walletId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crypto-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      toast({
        title: "Success",
        description: "Crypto wallet removed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove crypto wallet",
        variant: "destructive",
      });
    },
  });

  const syncWalletMutation = useMutation({
    mutationFn: async (walletId: number) => {
      return await apiRequest(`/api/crypto-wallets/${walletId}/sync`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crypto-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      toast({
        title: "Success",
        description: "Wallet synchronized successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to sync wallet",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (amount: string) => {
    const value = parseFloat(amount || "0");
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatCrypto = (amount: string, symbol: string) => {
    const value = parseFloat(amount || "0");
    return `${value.toFixed(8)} ${symbol}`;
  };

  const getBlockchainSymbol = (blockchain: string) => {
    const symbols: Record<string, string> = {
      bitcoin: "BTC",
      ethereum: "ETH",
      solana: "SOL",
      polygon: "MATIC",
      binance: "BNB",
      other: "TOKEN",
    };
    return symbols[blockchain] || "TOKEN";
  };

  const getWalletTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      hot: "bg-orange-100 text-orange-800",
      cold: "bg-blue-100 text-blue-800",
      exchange: "bg-purple-100 text-purple-800",
      defi: "bg-green-100 text-green-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const onSubmit = (data: z.infer<typeof cryptoWalletSchema>) => {
    createWalletMutation.mutate(data);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading crypto wallets...</div>;
  }

  const totalValue = wallets.reduce((sum, wallet) => sum + parseFloat(wallet.balanceUsd || "0"), 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Cryptocurrency Wallets</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Manage your digital assets across multiple blockchains
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto" data-testid="button-add-wallet">
              <Plus className="h-4 w-4 mr-2" />
              Add Wallet
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
            <DialogHeader className="flex-shrink-0">
              <DialogTitle>Add Cryptocurrency Wallet</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 overflow-y-auto flex-1 pr-2">
                <FormField
                  control={form.control}
                  name="walletName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Wallet Name</FormLabel>
                      <FormControl>
                        <Input placeholder="My Bitcoin Wallet" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="walletType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Wallet Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select wallet type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="hot">Hot Wallet</SelectItem>
                          <SelectItem value="cold">Cold Wallet</SelectItem>
                          <SelectItem value="exchange">Exchange</SelectItem>
                          <SelectItem value="defi">DeFi Protocol</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="blockchain"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Blockchain</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select blockchain" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="bitcoin">Bitcoin</SelectItem>
                          <SelectItem value="ethereum">Ethereum</SelectItem>
                          <SelectItem value="solana">Solana</SelectItem>
                          <SelectItem value="polygon">Polygon</SelectItem>
                          <SelectItem value="binance">Binance Smart Chain</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="walletAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Wallet Address (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="0x..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="balance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Balance</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.00000001" placeholder="0.00000000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="balanceUsd"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Balance (USD)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex-shrink-0 sticky bottom-0 bg-background pt-4">
                  <Button type="submit" className="w-full" data-testid="button-submit-wallet">
                    Add Wallet
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base sm:text-lg">Total Crypto Portfolio Value</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl sm:text-3xl font-bold">{formatCurrency(totalValue.toString())}</div>
          <div className="text-xs sm:text-sm text-muted-foreground mt-1">
            Across {wallets.length} wallet{wallets.length !== 1 ? 's' : ''}
          </div>
        </CardContent>
      </Card>

      {/* Wallets Grid */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {wallets.map((wallet) => (
          <Card key={wallet.id}>
            <CardHeader className="pb-2 sm:pb-3">
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Bitcoin className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                  <CardTitle className="text-base sm:text-lg truncate">{wallet.walletName}</CardTitle>
                </div>
                <Badge className={`${getWalletTypeColor(wallet.walletType)} text-xs flex-shrink-0`}>
                  {wallet.walletType}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 sm:space-y-3">
              <div>
                <div className="text-xs sm:text-sm text-muted-foreground">Blockchain</div>
                <div className="font-medium text-sm sm:text-base capitalize">{wallet.blockchain}</div>
              </div>
              
              {wallet.walletAddress && (
                <div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Address</div>
                  <div className="font-mono text-xs break-all sm:break-normal">
                    {wallet.walletAddress.slice(0, 6)}...{wallet.walletAddress.slice(-4)}
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs sm:text-sm text-muted-foreground">Balance</div>
                <div className="font-medium text-sm sm:text-base">
                  {formatCrypto(wallet.balance, getBlockchainSymbol(wallet.blockchain))}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  {formatCurrency(wallet.balanceUsd)}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => syncWalletMutation.mutate(wallet.id)}
                  disabled={syncWalletMutation.isPending}
                  data-testid={`button-sync-wallet-${wallet.id}`}
                  className="flex-1 sm:flex-none"
                >
                  <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="ml-2 sm:hidden">Sync</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteWalletMutation.mutate(wallet.id)}
                  disabled={deleteWalletMutation.isPending}
                  data-testid={`button-delete-wallet-${wallet.id}`}
                  className="flex-1 sm:flex-none"
                >
                  <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="ml-2 sm:hidden">Delete</span>
                </Button>
              </div>

              {wallet.lastSynced && (
                <div className="text-xs text-muted-foreground">
                  Last synced: {new Date(wallet.lastSynced).toLocaleDateString()}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {wallets.length === 0 && (
        <Card className="p-8 sm:p-12 text-center">
          <Wallet className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-muted-foreground" />
          <h3 className="text-base sm:text-lg font-semibold mb-2">No crypto wallets added</h3>
          <p className="text-sm sm:text-base text-muted-foreground mb-4">
            Add your cryptocurrency wallets to track your digital assets
          </p>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="w-full sm:w-auto"
            data-testid="button-add-first-wallet"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Wallet
          </Button>
        </Card>
      )}
    </div>
  );
}