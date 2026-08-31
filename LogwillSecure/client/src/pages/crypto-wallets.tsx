import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Bitcoin, RefreshCw, Trash2, Wallet } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertCryptoWalletSchema, type CryptoWallet, type InsertCryptoWallet } from "@shared/schema";


const blockchainOptions = [
  { value: "bitcoin", label: "Bitcoin (BTC)" },
  { value: "ethereum", label: "Ethereum (ETH)" },
  { value: "polygon", label: "Polygon (MATIC)" },
  { value: "binance", label: "Binance Smart Chain (BNB)" },
  { value: "cardano", label: "Cardano (ADA)" },
  { value: "solana", label: "Solana (SOL)" },
  { value: "avalanche", label: "Avalanche (AVAX)" },
  { value: "other", label: "Other" },
];

export default function CryptoWallets() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: wallets = [], isLoading } = useQuery<CryptoWallet[]>({
    queryKey: ['/api/crypto-wallets'],
  });

  const form = useForm<InsertCryptoWallet>({
    resolver: zodResolver(insertCryptoWalletSchema),
    defaultValues: {
      walletName: "",
      walletType: "hot",
      walletAddress: "",
      blockchain: "",
      balance: "",
      balanceUsd: "",
      notes: "",
    },
  });

  const createWalletMutation = useMutation({
    mutationFn: async (data: InsertCryptoWallet) => {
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

  const formatCurrency = (amount: string | null) => {
    const value = parseFloat(amount || "0");
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatCrypto = (amount: string | null, blockchain: string) => {
    const value = parseFloat(amount || "0");
    const symbol = blockchain.toUpperCase();
    return `${value.toLocaleString()} ${symbol}`;
  };

  const maskAddress = (address: string) => {
    if (!address || address.length <= 8) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getWalletTypeColor = (type: string) => {
    switch (type) {
      case 'cold': return 'bg-blue-500';
      case 'hot': return 'bg-orange-500';
      case 'exchange': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const onSubmit = (data: InsertCryptoWallet) => {
    // Convert empty strings to null for optional fields
    const processedData = {
      ...data,
      walletAddress: data.walletAddress || null,
      balance: data.balance || null,
      balanceUsd: data.balanceUsd || null,
      notes: data.notes || null,
    };
    
    createWalletMutation.mutate(processedData);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading crypto wallets...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Cryptocurrency Wallets</h1>
          <p className="text-muted-foreground">
            Track and manage your digital asset wallets across multiple blockchains
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Wallet
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Crypto Wallet</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="walletName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Wallet Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., My Bitcoin Wallet" {...field} />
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
                          <SelectItem value="hot">Hot Wallet (Software)</SelectItem>
                          <SelectItem value="cold">Cold Wallet (Hardware)</SelectItem>
                          <SelectItem value="exchange">Exchange Account</SelectItem>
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
                          {blockchainOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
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
                        <Input placeholder="0x..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="balance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Balance (Crypto)</FormLabel>
                        <FormControl>
                          <Input type="number" step="any" placeholder="0.0" {...field} value={field.value || ""} />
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
                          <Input type="number" step="0.01" placeholder="0.00" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Additional information about this wallet..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={createWalletMutation.isPending}>
                    {createWalletMutation.isPending ? "Adding..." : "Add Wallet"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {wallets.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <Bitcoin className="h-12 w-12 mx-auto text-muted-foreground" />
                <div>
                  <h3 className="text-lg font-semibold">No crypto wallets added</h3>
                  <p className="text-muted-foreground">
                    Add your first crypto wallet to start tracking your digital assets
                  </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Wallet
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ) : (
          wallets.map((wallet) => (
            <Card key={wallet.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${getWalletTypeColor(wallet.walletType)}`} />
                    <div>
                      <CardTitle className="text-lg">{wallet.walletName}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {wallet.blockchain} • {wallet.walletType} wallet
                        {wallet.walletAddress && ` • ${maskAddress(wallet.walletAddress)}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={wallet.isActive ? "default" : "secondary"}>
                      {wallet.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-2xl font-bold">{formatCurrency(wallet.balanceUsd)}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCrypto(wallet.balance, wallet.blockchain)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Last synced: {wallet.lastSynced ? 
                        new Date(wallet.lastSynced).toLocaleDateString() : 
                        'Never'
                      }
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => syncWalletMutation.mutate(wallet.id)}
                      disabled={syncWalletMutation.isPending}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteWalletMutation.mutate(wallet.id)}
                      disabled={deleteWalletMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {wallet.notes && (
                  <div className="mt-3 p-3 bg-muted rounded-md">
                    <p className="text-sm">{wallet.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Security Notice</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              • Never share your private keys or seed phrases with anyone
            </p>
            <p>
              • This system stores only wallet addresses and balances, not private keys
            </p>
            <p>
              • In production, this would integrate with blockchain APIs for real-time balance updates
            </p>
            <p>
              • Consider using hardware wallets for long-term storage of significant amounts
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}