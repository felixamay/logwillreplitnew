import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { 
  DollarSign, 
  TrendingUp, 
  Wallet, 
  Building, 
  Plus, 
  RefreshCw, 
  Bitcoin,
  CreditCard,
  Calculator,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface PortfolioSummary {
  totalValue: number;
  bankAccounts: { count: number; value: number };
  crypto: { count: number; value: number };
  investments: { count: number; value: number };
  realEstate: { count: number; value: number };
  allocation: {
    bankAccounts: number;
    crypto: number;
    investments: number;
    realEstate: number;
  };
}

interface BankAccount {
  id: number;
  institutionName: string;
  accountType: string;
  accountNumber: string;
  balance: string;
  currency: string;
  isActive: boolean;
  lastSynced: string;
}

interface CryptoWallet {
  id: number;
  walletName: string;
  walletType: string;
  blockchain: string;
  balance: string;
  balanceUsd: string;
  isActive: boolean;
  lastSynced: string;
}

interface InvestmentHolding {
  id: number;
  symbol: string;
  securityName: string;
  securityType: string;
  quantity: string;
  currentPrice: string;
  totalValue: string;
  gainLoss: string;
  gainLossPercent: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

interface TaxEstimate {
  estateValue: number;
  totalDeductions: number;
  taxableEstate: number;
  federal: {
    exemption: number;
    tax: number;
    rate: number;
  };
  state: {
    exemption: number;
    tax: number;
    jurisdiction: string;
  };
  totalTax: number;
  effectiveRate: number;
  netEstate: number;
  optimizationStrategies: Array<{
    strategy: string;
    description: string;
    potentialSavings: number;
    implementation: string;
  }>;
}

export default function FinancialPortfolio() {
  const [showBalances, setShowBalances] = useState(true);
  const [isTaxDialogOpen, setIsTaxDialogOpen] = useState(false);
  const [taxEstimate, setTaxEstimate] = useState<TaxEstimate | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: portfolioSummary, isLoading: summaryLoading } = useQuery<PortfolioSummary>({
    queryKey: ['/api/portfolio/summary'],
  });

  const { data: bankAccounts = [], isLoading: bankAccountsLoading } = useQuery<BankAccount[]>({
    queryKey: ['/api/bank-accounts'],
  });

  const { data: cryptoWallets = [], isLoading: cryptoLoading } = useQuery<CryptoWallet[]>({
    queryKey: ['/api/crypto-wallets'],
  });

  const { data: investments = [], isLoading: investmentsLoading } = useQuery<InvestmentHolding[]>({
    queryKey: ['/api/investments'],
  });

  const syncAccountsMutation = useMutation({
    mutationFn: async () => {
      // Sync all accounts
      await Promise.all([
        ...bankAccounts.map(account => 
          apiRequest(`/api/bank-accounts/${account.id}/sync`, 'POST')
        ),
        ...cryptoWallets.map(wallet => 
          apiRequest(`/api/crypto-wallets/${wallet.id}/sync`, 'POST')
        ),
        apiRequest('/api/investments/sync-prices', 'POST')
      ]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/portfolio/summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bank-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crypto-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/investments'] });
      toast({
        title: "Success",
        description: "All accounts have been synchronized",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to sync accounts",
        variant: "destructive",
      });
    },
  });

  const calculateTaxMutation = useMutation({
    mutationFn: async (estateValue: number) => {
      const response = await apiRequest('/api/tax-estimate', 'POST', { estateValue });
      const data = await response.json();
      console.log('Tax estimate response:', data);
      return data as TaxEstimate;
    },
    onSuccess: (data: TaxEstimate) => {
      console.log('Tax estimate data received:', data);
      setTaxEstimate(data);
      setIsTaxDialogOpen(true);
      toast({
        title: "Tax Estimate Calculated",
        description: "Your estate tax estimate has been calculated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to calculate tax estimate",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (amount: number | string) => {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (showBalances) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(value);
    }
    return '****';
  };

  const formatBalance = (balance: string) => {
    if (showBalances) {
      return balance ? `****${balance.slice(-4)}` : 'N/A';
    }
    return '****';
  };

  const pieData = portfolioSummary ? [
    { name: 'Bank Accounts', value: portfolioSummary.allocation.bankAccounts, color: COLORS[0] },
    { name: 'Crypto', value: portfolioSummary.allocation.crypto, color: COLORS[1] },
    { name: 'Investments', value: portfolioSummary.allocation.investments, color: COLORS[2] },
    { name: 'Real Estate', value: portfolioSummary.allocation.realEstate, color: COLORS[3] },
  ].filter(item => item.value > 0) : [];

  const barData = portfolioSummary ? [
    { name: 'Bank Accounts', value: portfolioSummary.bankAccounts.value, count: portfolioSummary.bankAccounts.count },
    { name: 'Crypto', value: portfolioSummary.crypto.value, count: portfolioSummary.crypto.count },
    { name: 'Investments', value: portfolioSummary.investments.value, count: portfolioSummary.investments.count },
    { name: 'Real Estate', value: portfolioSummary.realEstate.value, count: portfolioSummary.realEstate.count },
  ] : [];

  if (summaryLoading) {
    return <div className="flex items-center justify-center h-64">Loading portfolio...</div>;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Financial Portfolio</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Track and manage all your financial assets in one place
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowBalances(!showBalances)}
            className="w-full sm:w-auto"
            data-testid="button-toggle-balances"
          >
            {showBalances ? <EyeOff className="h-4 w-4 sm:mr-2" /> : <Eye className="h-4 w-4 sm:mr-2" />}
            <span className="ml-2 sm:ml-0">{showBalances ? 'Hide' : 'Show'} Balances</span>
          </Button>
          <Button
            onClick={() => syncAccountsMutation.mutate()}
            disabled={syncAccountsMutation.isPending}
            className="w-full sm:w-auto"
            data-testid="button-sync-all"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {syncAccountsMutation.isPending ? 'Syncing...' : 'Sync All'}
          </Button>
        </div>
      </div>

      {/* Portfolio Overview */}
      {portfolioSummary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                Total Portfolio Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{formatCurrency(portfolioSummary.totalValue)}</div>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
                <span className="text-xs sm:text-sm text-green-500">Estate Value</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                Bank Accounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{formatCurrency(portfolioSummary.bankAccounts.value)}</div>
              <div className="flex items-center gap-2 mt-2">
                <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 text-blue-500" />
                <span className="text-xs sm:text-sm text-muted-foreground">{portfolioSummary.bankAccounts.count} accounts</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                Cryptocurrency
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{formatCurrency(portfolioSummary.crypto.value)}</div>
              <div className="flex items-center gap-2 mt-2">
                <Bitcoin className="h-3 w-3 sm:h-4 sm:w-4 text-orange-500" />
                <span className="text-xs sm:text-sm text-muted-foreground">{portfolioSummary.crypto.count} wallets</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                Investments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{formatCurrency(portfolioSummary.investments.value)}</div>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
                <span className="text-xs sm:text-sm text-muted-foreground">{portfolioSummary.investments.count} holdings</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      {portfolioSummary && pieData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Asset Allocation</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Asset Values</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(value) => `$${(value / 1000)}k`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Links to Sub-Pages */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-12 sm:mb-16">
        <Link href="/bank-accounts">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" data-testid="card-bank-accounts">
            <CardHeader className="pb-2 sm:pb-3">
              <div className="flex items-center gap-1 sm:gap-2">
                <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
                <CardTitle className="text-xs sm:text-sm">Bank Accounts</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{bankAccounts.length}</div>
              <p className="text-xs text-muted-foreground">Manage accounts</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/cryptocurrency">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" data-testid="card-crypto">
            <CardHeader className="pb-2 sm:pb-3">
              <div className="flex items-center gap-1 sm:gap-2">
                <Bitcoin className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
                <CardTitle className="text-xs sm:text-sm">Crypto Wallets</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{cryptoWallets.length}</div>
              <p className="text-xs text-muted-foreground">Track crypto</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/investments">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" data-testid="card-investments">
            <CardHeader className="pb-2 sm:pb-3">
              <div className="flex items-center gap-1 sm:gap-2">
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
                <CardTitle className="text-xs sm:text-sm">Investments</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{investments.length}</div>
              <p className="text-xs text-muted-foreground">Stock portfolio</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/tax-planning">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" data-testid="card-tax-planning">
            <CardHeader className="pb-2 sm:pb-3">
              <div className="flex items-center gap-1 sm:gap-2">
                <Calculator className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />
                <CardTitle className="text-xs sm:text-sm">Tax Planning</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">Plan</div>
              <p className="text-xs text-muted-foreground">Estate tax</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Detailed Views */}
      <Tabs defaultValue="bank-accounts">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-6">
          <TabsTrigger value="bank-accounts" className="text-xs sm:text-sm">Bank Accounts</TabsTrigger>
          <TabsTrigger value="crypto" className="text-xs sm:text-sm">Crypto</TabsTrigger>
          <TabsTrigger value="investments" className="text-xs sm:text-sm">Investments</TabsTrigger>
          <TabsTrigger value="tax-planning" className="text-xs sm:text-sm">Tax</TabsTrigger>
        </TabsList>

        <TabsContent value="bank-accounts" className="space-y-3 sm:space-y-4 pt-6">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 sm:gap-0">
            <h3 className="text-base sm:text-lg font-semibold">Bank Accounts</h3>
            <Link href="/bank-accounts">
              <Button className="w-full sm:w-auto" data-testid="button-manage-bank-accounts">
                <Plus className="h-4 w-4 mr-2" />
                Manage Accounts
              </Button>
            </Link>
          </div>
          <div className="grid gap-4">
            {bankAccountsLoading ? (
              <div>Loading bank accounts...</div>
            ) : bankAccounts.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    No bank accounts connected. Add your first account to get started.
                  </div>
                </CardContent>
              </Card>
            ) : (
              bankAccounts.map((account) => (
                <Card key={account.id}>
                  <CardContent className="pt-4 sm:pt-6">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3 sm:gap-0">
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm sm:text-base">{account.institutionName}</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          {account.accountType} • {formatBalance(account.accountNumber)}
                        </p>
                        <p className="text-base sm:text-lg font-semibold mt-2">
                          {formatCurrency(account.balance)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <Badge variant={account.isActive ? "default" : "secondary"} className="text-xs">
                          {account.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="crypto" className="space-y-3 sm:space-y-4 pt-6">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 sm:gap-0">
            <h3 className="text-base sm:text-lg font-semibold">Cryptocurrency Wallets</h3>
            <Link href="/cryptocurrency">
              <Button className="w-full sm:w-auto" data-testid="button-manage-crypto">
                <Plus className="h-4 w-4 mr-2" />
                Manage Wallets
              </Button>
            </Link>
          </div>
          <div className="grid gap-4">
            {cryptoLoading ? (
              <div>Loading crypto wallets...</div>
            ) : cryptoWallets.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    No crypto wallets connected. Add your first wallet to track digital assets.
                  </div>
                </CardContent>
              </Card>
            ) : (
              cryptoWallets.map((wallet) => (
                <Card key={wallet.id}>
                  <CardContent className="pt-4 sm:pt-6">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3 sm:gap-0">
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm sm:text-base">{wallet.walletName}</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          {wallet.blockchain} • {wallet.walletType}
                        </p>
                        <p className="text-base sm:text-lg font-semibold mt-2">
                          {formatCurrency(wallet.balanceUsd)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <Badge variant={wallet.isActive ? "default" : "secondary"} className="text-xs">
                          {wallet.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="investments" className="space-y-3 sm:space-y-4 pt-6">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 sm:gap-0">
            <h3 className="text-base sm:text-lg font-semibold">Investment Holdings</h3>
            <Link href="/investments">
              <Button className="w-full sm:w-auto" data-testid="button-manage-investments">
                <Plus className="h-4 w-4 mr-2" />
                Manage Investments
              </Button>
            </Link>
          </div>
          <div className="space-y-4">
            {investmentsLoading ? (
              <div>Loading investments...</div>
            ) : investments.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    No investments tracked. Add your first investment to monitor your portfolio.
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {investments.map((investment) => (
                  <Card key={investment.id}>
                    <CardContent className="pt-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm sm:text-base">{investment.symbol}</span>
                            <Badge variant="outline" className="text-xs">{investment.securityType}</Badge>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground truncate">{investment.securityName}</p>
                          <p className="text-xs sm:text-sm mt-1">{investment.quantity} shares @ {formatCurrency(investment.currentPrice)}</p>
                        </div>
                        <div className="text-left sm:text-right">
                          <div className="font-bold text-sm sm:text-base">{formatCurrency(investment.totalValue)}</div>
                          <div className={`text-xs sm:text-sm ${parseFloat(investment.gainLoss) >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {formatCurrency(investment.gainLoss)} ({investment.gainLossPercent}%)
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="tax-planning" className="space-y-3 sm:space-y-4 pt-6">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 sm:gap-0">
            <h3 className="text-base sm:text-lg font-semibold">Tax Planning</h3>
            <Button 
              className="w-full sm:w-auto" 
              data-testid="button-calculate-tax"
              onClick={() => {
                if (portfolioSummary) {
                  calculateTaxMutation.mutate(portfolioSummary.totalValue);
                }
              }}
              disabled={calculateTaxMutation.isPending || !portfolioSummary}
            >
              <Calculator className="h-4 w-4 mr-2" />
              {calculateTaxMutation.isPending ? 'Calculating...' : 'Calculate Tax Estimate'}
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Estate Tax Calculator</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground">
                Use the tax calculator to estimate federal and state estate taxes based on your current portfolio value and beneficiary distributions.
              </div>
            </CardContent>
          </Card>

          {/* Tax Estimate Results Dialog */}
          <Dialog open={isTaxDialogOpen} onOpenChange={setIsTaxDialogOpen}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Estate Tax Estimate</DialogTitle>
              </DialogHeader>
              {taxEstimate && taxEstimate.federal && taxEstimate.state && (
                <div className="space-y-4">
                  {/* Summary Section */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Estate Value:</span>
                        <span className="font-bold text-lg">{formatCurrency(taxEstimate.estateValue ?? 0)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Tax Liability:</span>
                        <span className="font-bold text-lg text-red-600">{formatCurrency(taxEstimate.totalTax ?? 0)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Net Estate (After Tax):</span>
                        <span className="font-bold text-lg text-green-600">{formatCurrency(taxEstimate.netEstate ?? 0)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Effective Tax Rate:</span>
                        <span className="font-bold">{(taxEstimate.effectiveRate ?? 0).toFixed(2)}%</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Federal Tax */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Federal Estate Tax</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Federal Exemption:</span>
                        <span className="font-medium">{formatCurrency(taxEstimate.federal?.exemption ?? 0)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Taxable Estate:</span>
                        <span className="font-medium">{formatCurrency(taxEstimate.taxableEstate ?? 0)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Federal Tax:</span>
                        <span className="font-bold text-red-600">{formatCurrency(taxEstimate.federal?.tax ?? 0)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Tax Rate:</span>
                        <span className="font-medium">{((taxEstimate.federal?.rate ?? 0) * 100).toFixed(0)}%</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* State Tax */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">State Estate Tax</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Jurisdiction:</span>
                        <span className="font-medium capitalize">{(taxEstimate.state?.jurisdiction ?? 'federal_only').replace(/_/g, ' ')}</span>
                      </div>
                      {(taxEstimate.state?.tax ?? 0) > 0 ? (
                        <>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">State Exemption:</span>
                            <span className="font-medium">{formatCurrency(taxEstimate.state?.exemption ?? 0)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">State Tax:</span>
                            <span className="font-bold text-red-600">{formatCurrency(taxEstimate.state?.tax ?? 0)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span>No state estate tax applies</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Optimization Strategies */}
                  {taxEstimate.optimizationStrategies && taxEstimate.optimizationStrategies.length > 0 && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          Tax Optimization Strategies
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {taxEstimate.optimizationStrategies.map((item, index) => (
                            <div key={index} className="border-l-2 border-blue-500 pl-3">
                              <h4 className="font-semibold text-sm">{item.strategy}</h4>
                              <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                              <p className="text-sm mt-1">
                                <span className="text-green-600 font-medium">
                                  Potential Savings: {formatCurrency(item.potentialSavings)}
                                </span>
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {item.implementation}
                              </p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div className="flex justify-end">
                    <Button onClick={() => setIsTaxDialogOpen(false)} data-testid="button-close-tax-dialog">
                      Close
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}