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
import { Plus, TrendingUp, TrendingDown, RefreshCw, Trash2, BarChart3 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const investmentSchema = z.object({
  symbol: z.string().min(1, "Symbol is required").toUpperCase(),
  securityName: z.string().min(1, "Security name is required"),
  securityType: z.enum(["stock", "etf", "mutual_fund", "bond", "reit", "commodity"]),
  quantity: z.string().min(1, "Quantity is required"),
  purchasePrice: z.string().min(1, "Purchase price is required"),
  currentPrice: z.string().optional(),
  brokerageAccount: z.string().optional(),
});

interface InvestmentHolding {
  id: number;
  symbol: string;
  securityName: string;
  securityType: string;
  quantity: string;
  purchasePrice: string;
  currentPrice: string;
  totalValue: string;
  gainLoss: string;
  gainLossPercent: string;
  brokerageAccount?: string;
  lastUpdated: string;
}

export default function Investments() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: investments = [], isLoading } = useQuery<InvestmentHolding[]>({
    queryKey: ['/api/investments'],
  });

  const form = useForm<z.infer<typeof investmentSchema>>({
    resolver: zodResolver(investmentSchema),
    defaultValues: {
      symbol: "",
      securityName: "",
      securityType: "stock",
      quantity: "",
      purchasePrice: "",
      currentPrice: "",
      brokerageAccount: "",
    },
  });

  const createInvestmentMutation = useMutation({
    mutationFn: async (data: z.infer<typeof investmentSchema>) => {
      return await apiRequest('/api/investments', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/investments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Investment added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add investment",
        variant: "destructive",
      });
    },
  });

  const deleteInvestmentMutation = useMutation({
    mutationFn: async (investmentId: number) => {
      return await apiRequest(`/api/investments/${investmentId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/investments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      toast({
        title: "Success",
        description: "Investment removed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove investment",
        variant: "destructive",
      });
    },
  });

  const syncPricesMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/investments/sync-prices', 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/investments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      toast({
        title: "Success",
        description: "Investment prices updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update prices",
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

  const formatPercent = (percent: string) => {
    const value = parseFloat(percent || "0");
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getSecurityTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      stock: "bg-blue-100 text-blue-800",
      etf: "bg-green-100 text-green-800",
      mutual_fund: "bg-purple-100 text-purple-800",
      bond: "bg-yellow-100 text-yellow-800",
      reit: "bg-orange-100 text-orange-800",
      commodity: "bg-gray-100 text-gray-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const onSubmit = (data: z.infer<typeof investmentSchema>) => {
    createInvestmentMutation.mutate(data);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading investments...</div>;
  }

  const totalValue = investments.reduce((sum, inv) => sum + parseFloat(inv.totalValue || "0"), 0);
  const totalGainLoss = investments.reduce((sum, inv) => sum + parseFloat(inv.gainLoss || "0"), 0);
  const totalGainLossPercent = totalValue > 0 ? (totalGainLoss / (totalValue - totalGainLoss)) * 100 : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Investment Portfolio</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Track your stocks, ETFs, bonds, and other investments
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={() => syncPricesMutation.mutate()}
            className="w-full sm:w-auto"
            data-testid="button-sync-prices"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Update Prices
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto" data-testid="button-add-investment">
                <Plus className="h-4 w-4 mr-2" />
                Add Investment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>Add Investment</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 overflow-y-auto flex-1 pr-2">
                  <FormField
                    control={form.control}
                    name="symbol"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Symbol/Ticker</FormLabel>
                        <FormControl>
                          <Input placeholder="AAPL" {...field} onChange={(e) => field.onChange(e.target.value.toUpperCase())} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="securityName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Security Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Apple Inc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="securityType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Security Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select security type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="stock">Stock</SelectItem>
                            <SelectItem value="etf">ETF</SelectItem>
                            <SelectItem value="mutual_fund">Mutual Fund</SelectItem>
                            <SelectItem value="bond">Bond</SelectItem>
                            <SelectItem value="reit">REIT</SelectItem>
                            <SelectItem value="commodity">Commodity</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.0001" placeholder="100" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="purchasePrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Purchase Price (per share)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="150.00" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="brokerageAccount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brokerage Account (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Fidelity, Vanguard, etc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex-shrink-0 sticky bottom-0 bg-background pt-4">
                    <Button type="submit" className="w-full" data-testid="button-submit-investment">
                      Add Investment
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium">Total Portfolio Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{formatCurrency(totalValue.toString())}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium">Total Gain/Loss</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-xl sm:text-2xl font-bold ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(totalGainLoss.toString())}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium">Return</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-xl sm:text-2xl font-bold ${totalGainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatPercent(totalGainLossPercent.toString())}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Investments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          {investments.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {investments.map((investment) => (
                <div key={investment.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border rounded-lg space-y-3 sm:space-y-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-bold text-base sm:text-lg">{investment.symbol}</span>
                      <Badge className={`${getSecurityTypeColor(investment.securityType)} text-xs`}>
                        {investment.securityType.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground truncate">{investment.securityName}</div>
                    <div className="text-xs sm:text-sm mt-1">
                      {investment.quantity} shares @ {formatCurrency(investment.purchasePrice)}
                      {investment.brokerageAccount && (
                        <span className="text-muted-foreground block sm:inline"> {!investment.brokerageAccount.startsWith('•') && '• '}{investment.brokerageAccount}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex justify-between sm:block sm:text-right sm:ml-4">
                    <div>
                      <div className="font-bold text-base sm:text-lg">{formatCurrency(investment.totalValue)}</div>
                      <div className={`flex items-center sm:justify-end gap-1 text-xs sm:text-sm ${parseFloat(investment.gainLoss) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {parseFloat(investment.gainLoss) >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        <span className="whitespace-nowrap">
                          {formatCurrency(investment.gainLoss)} ({formatPercent(investment.gainLossPercent)})
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Current: {formatCurrency(investment.currentPrice)}/share
                      </div>
                    </div>
                    
                    <div className="sm:hidden flex items-start">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteInvestmentMutation.mutate(investment.id)}
                        disabled={deleteInvestmentMutation.isPending}
                        data-testid={`button-delete-investment-${investment.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="hidden sm:block sm:ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteInvestmentMutation.mutate(investment.id)}
                      disabled={deleteInvestmentMutation.isPending}
                      data-testid={`button-delete-investment-${investment.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12 px-4">
              <BarChart3 className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-muted-foreground" />
              <h3 className="text-base sm:text-lg font-semibold mb-2">No investments added</h3>
              <p className="text-sm sm:text-base text-muted-foreground mb-4">
                Start tracking your investment portfolio
              </p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="w-full sm:w-auto"
                data-testid="button-add-first-investment"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Investment
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}