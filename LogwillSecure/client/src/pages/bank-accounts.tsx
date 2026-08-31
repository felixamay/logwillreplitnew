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
import { Plus, CreditCard, RefreshCw, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertBankAccountSchema, type BankAccount, type InsertBankAccount } from "@shared/schema";


export default function BankAccounts() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts = [], isLoading } = useQuery<BankAccount[]>({
    queryKey: ['/api/bank-accounts'],
  });

  const form = useForm<InsertBankAccount>({
    resolver: zodResolver(insertBankAccountSchema),
    defaultValues: {
      institutionName: "",
      accountType: "checking",
      accountNumber: "",
      routingNumber: "",
      balance: "",
      currency: "USD",
    },
  });

  const createAccountMutation = useMutation({
    mutationFn: async (data: InsertBankAccount) => {
      return await apiRequest('/api/bank-accounts', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bank-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Bank account added successfully",
      });
    },
    onError: (error: any) => {
      console.error("Bank account creation error:", error);
      
      let errorMessage = "Failed to add bank account";
      
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.response?.status === 401) {
        errorMessage = "Please log in to add bank accounts";
      } else if (error?.response?.status === 400) {
        errorMessage = "Please check all required fields are filled correctly";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async (accountId: number) => {
      return await apiRequest(`/api/bank-accounts/${accountId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bank-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      toast({
        title: "Success",
        description: "Bank account removed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove bank account",
        variant: "destructive",
      });
    },
  });

  const syncAccountMutation = useMutation({
    mutationFn: async (accountId: number) => {
      return await apiRequest(`/api/bank-accounts/${accountId}/sync`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bank-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      toast({
        title: "Success",
        description: "Account synchronized successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to sync account",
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

  const maskAccountNumber = (accountNumber: string | null) => {
    if (!accountNumber || accountNumber.length <= 4) return accountNumber || "****";
    return `****${accountNumber.slice(-4)}`;
  };

  const onSubmit = (data: InsertBankAccount) => {
    // Convert empty strings to null for optional fields
    const processedData = {
      ...data,
      accountNumber: data.accountNumber || null,
      routingNumber: data.routingNumber || null,
      balance: data.balance || null,
    };
    
    console.log("Submitting bank account data:", processedData);
    createAccountMutation.mutate(processedData);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading bank accounts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Bank Accounts</h1>
          <p className="text-muted-foreground">
            Connect and manage your bank accounts for real-time asset tracking
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Account
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Bank Account</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="institutionName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank/Institution Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Chase Bank" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="accountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select account type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="checking">Checking</SelectItem>
                          <SelectItem value="savings">Savings</SelectItem>
                          <SelectItem value="credit">Credit</SelectItem>
                          <SelectItem value="investment">Investment</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="accountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Number (Last 4 digits)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 1234" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="routingNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Routing Number (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 123456789" {...field} value={field.value || ""} />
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
                      <FormLabel>Current Balance (Optional)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={createAccountMutation.isPending}>
                    {createAccountMutation.isPending ? "Adding..." : "Add Account"}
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
        {accounts.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <CreditCard className="h-12 w-12 mx-auto text-muted-foreground" />
                <div>
                  <h3 className="text-lg font-semibold">No bank accounts connected</h3>
                  <p className="text-muted-foreground">
                    Add your first bank account to start tracking your financial assets
                  </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Account
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ) : (
          accounts.map((account) => (
            <Card key={account.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{account.institutionName}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {account.accountType} • {maskAccountNumber(account.accountNumber)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={account.isActive ? "default" : "secondary"}>
                      {account.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-2xl font-bold">{formatCurrency(account.balance)}</p>
                    <p className="text-sm text-muted-foreground">
                      Last synced: {account.lastSynced ? 
                        new Date(account.lastSynced).toLocaleDateString() : 
                        'Never'
                      }
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => syncAccountMutation.mutate(account.id)}
                      disabled={syncAccountMutation.isPending}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteAccountMutation.mutate(account.id)}
                      disabled={deleteAccountMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Integration Notice</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            In a production environment, this would integrate with services like Plaid or Yodlee 
            to securely connect to your bank accounts and automatically sync balances. 
            For now, you can manually add account information and update balances.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}