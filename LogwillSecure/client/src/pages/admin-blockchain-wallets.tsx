import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Coins, Search, Users, TrendingUp, FileText, Wallet } from "lucide-react";

interface AdminEthPurchase {
  id: number;
  userId: string;
  amountUsd: string;
  amountEth: string;
  ethPriceUsd: string;
  walletAddress: string | null;
  note: string | null;
  willAssigned: boolean;
  status: string;
  createdAt: string;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export default function AdminBlockchainWallets() {
  const [search, setSearch] = useState("");

  const { data: purchases = [], isLoading } = useQuery<AdminEthPurchase[]>({
    queryKey: ["/api/admin/blockchain-wallets"],
  });

  const formatCurrency = (val: string | number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val));

  const formatEth = (val: string | number) => `${parseFloat(String(val)).toFixed(8)} ETH`;

  const filtered = purchases.filter((p) => {
    const term = search.toLowerCase();
    const fullName = `${p.firstName || ""} ${p.lastName || ""}`.toLowerCase();
    return (
      !search ||
      p.username.toLowerCase().includes(term) ||
      p.email.toLowerCase().includes(term) ||
      fullName.includes(term)
    );
  });

  // Aggregate stats
  const totalEth = purchases.reduce((sum, p) => sum + parseFloat(p.amountEth), 0);
  const totalUsd = purchases.reduce((sum, p) => sum + parseFloat(p.amountUsd), 0);
  const uniqueUsers = new Set(purchases.map((p) => p.userId)).size;
  const willAssignedCount = purchases.filter((p) => p.willAssigned).length;

  // Group by user for summary
  const byUser = filtered.reduce<Record<string, { purchases: AdminEthPurchase[]; totalEth: number; totalUsd: number }>>((acc, p) => {
    if (!acc[p.userId]) acc[p.userId] = { purchases: [], totalEth: 0, totalUsd: 0 };
    acc[p.userId].purchases.push(p);
    acc[p.userId].totalEth += parseFloat(p.amountEth);
    acc[p.userId].totalUsd += parseFloat(p.amountUsd);
    return acc;
  }, {});

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-gray-500">Loading blockchain wallet data...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Coins className="h-7 w-7 text-blue-600" />
          Blockchain Wallets
        </h1>
        <p className="text-gray-500 text-sm mt-1">View all user ETH purchases and estate wallet holdings</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs text-gray-500">Total ETH Held</div>
              <Coins className="h-4 w-4 text-blue-500" />
            </div>
            <div className="text-xl font-bold text-gray-900">{totalEth.toFixed(6)}</div>
            <div className="text-xs text-gray-400">ETH across all users</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs text-gray-500">Total Value (USD)</div>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
            <div className="text-xl font-bold text-gray-900">{formatCurrency(totalUsd)}</div>
            <div className="text-xs text-gray-400">recorded purchases</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs text-gray-500">Active Users</div>
              <Users className="h-4 w-4 text-purple-500" />
            </div>
            <div className="text-xl font-bold text-gray-900">{uniqueUsers}</div>
            <div className="text-xs text-gray-400">with ETH holdings</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs text-gray-500">In Wills</div>
              <FileText className="h-4 w-4 text-orange-500" />
            </div>
            <div className="text-xl font-bold text-gray-900">{willAssignedCount}</div>
            <div className="text-xs text-gray-400">purchases designated</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search by username, email, or name..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* User Holdings */}
      {Object.keys(byUser).length === 0 ? (
        <Card className="p-12 text-center">
          <Coins className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No blockchain wallet data</h3>
          <p className="text-gray-500 text-sm">No users have purchased ETH through the estate wallet yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(byUser).map(([userId, data]) => {
            const { purchases: userPurchases, totalEth: userEth, totalUsd: userUsd } = data;
            const sample = userPurchases[0];
            const displayName = sample.firstName || sample.lastName
              ? `${sample.firstName || ""} ${sample.lastName || ""}`.trim()
              : sample.username;
            const willCount = userPurchases.filter(p => p.willAssigned).length;

            return (
              <Card key={userId} className="overflow-hidden">
                <CardHeader className="bg-gray-50 border-b py-3 px-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-blue-700">
                          {(displayName[0] || "?").toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{displayName}</div>
                        <div className="text-xs text-gray-500">{sample.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-right">
                      <div>
                        <div className="font-bold text-blue-700">{userEth.toFixed(8)} ETH</div>
                        <div className="text-xs text-gray-500">{formatCurrency(userUsd)}</div>
                      </div>
                      {willCount > 0 && (
                        <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                          <FileText className="h-3 w-3 mr-1" />
                          {willCount} in will
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y">
                    {userPurchases.map((purchase) => (
                      <div key={purchase.id} className="flex items-center justify-between px-4 py-3 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${purchase.willAssigned ? "bg-purple-100" : "bg-blue-100"}`}>
                            <Coins className={`h-4 w-4 ${purchase.willAssigned ? "text-purple-600" : "text-blue-600"}`} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-gray-900">
                              {formatEth(purchase.amountEth)}
                              <span className="text-gray-400 font-normal ml-2 text-xs">≈ {formatCurrency(purchase.amountUsd)}</span>
                            </div>
                            {purchase.note && (
                              <div className="text-xs text-gray-400 truncate italic">"{purchase.note}"</div>
                            )}
                            {purchase.walletAddress && (
                              <div className="text-xs font-mono text-gray-400 truncate">
                                {purchase.walletAddress.slice(0, 10)}...{purchase.walletAddress.slice(-6)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {purchase.willAssigned && (
                            <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">In Will</Badge>
                          )}
                          <div className="text-xs text-gray-400">
                            {new Date(purchase.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
