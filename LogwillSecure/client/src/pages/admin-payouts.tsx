import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DollarSign, CheckCircle, XCircle, Clock, Filter, User, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";

export default function AdminPayouts() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedPayout, setSelectedPayout] = useState<any>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [failureReason, setFailureReason] = useState("");

  // Redirect if not admin
  if (user && user.userRole !== "admin") {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>You must be an admin to access this page.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Fetch payouts
  const { data: payouts, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/payouts", statusFilter],
    queryFn: async () => {
      const url = statusFilter === "all" 
        ? "/api/admin/payouts" 
        : `/api/admin/payouts?status=${statusFilter}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch payouts");
      return response.json();
    },
  });

  // Approve payout mutation
  const approveMutation = useMutation({
    mutationFn: async (data: { payoutId: number; transactionId?: string; adminNotes?: string }) => {
      const response = await fetch("/api/admin/payouts/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to approve payout");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payout Approved",
        description: "The payout has been marked as completed and the user will be notified.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payouts"] });
      setShowApproveDialog(false);
      setTransactionId("");
      setAdminNotes("");
      setSelectedPayout(null);
    },
    onError: (error: any) => {
      toast({
        title: "Approval Failed",
        description: error.message || "Failed to approve payout",
        variant: "destructive",
      });
    },
  });

  // Reject payout mutation
  const rejectMutation = useMutation({
    mutationFn: async (data: { payoutId: number; failureReason?: string; adminNotes?: string }) => {
      const response = await fetch("/api/admin/payouts/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to reject payout");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payout Rejected",
        description: "The payout has been rejected and the user will be notified.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payouts"] });
      setShowRejectDialog(false);
      setFailureReason("");
      setAdminNotes("");
      setSelectedPayout(null);
    },
    onError: (error: any) => {
      toast({
        title: "Rejection Failed",
        description: error.message || "Failed to reject payout",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (payout: any) => {
    setSelectedPayout(payout);
    setShowApproveDialog(true);
  };

  const handleReject = (payout: any) => {
    setSelectedPayout(payout);
    setShowRejectDialog(true);
  };

  const confirmApprove = () => {
    if (!selectedPayout) return;
    approveMutation.mutate({
      payoutId: selectedPayout.id,
      transactionId: transactionId || undefined,
      adminNotes: adminNotes || undefined,
    });
  };

  const confirmReject = () => {
    if (!selectedPayout) return;
    rejectMutation.mutate({
      payoutId: selectedPayout.id,
      failureReason: failureReason || undefined,
      adminNotes: adminNotes || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: any; label: string; icon: any }> = {
      pending: { variant: "outline", label: "Pending", icon: Clock },
      processing: { variant: "secondary", label: "Processing", icon: Clock },
      completed: { variant: "default", label: "Completed", icon: CheckCircle },
      rejected: { variant: "destructive", label: "Rejected", icon: XCircle },
      failed: { variant: "destructive", label: "Failed", icon: XCircle },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant as any} className="flex items-center gap-1 w-fit">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const pendingCount = (payouts as any)?.filter((p: any) => p.status === "pending").length || 0;
  const totalAmount = (payouts as any)?.reduce((sum: number, p: any) => sum + parseFloat(p.amount), 0) || 0;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="h-96 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Payout Management</h1>
        <p className="text-gray-600 mt-2">Review and process referral payout requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Payouts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{pendingCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{(payouts as any)?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">${totalAmount.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter Payouts
              </CardTitle>
              <CardDescription>Filter by status to manage payouts efficiently</CardDescription>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48" data-testid="status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payouts</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Payouts List */}
      <Card>
        <CardHeader>
          <CardTitle>Payout Requests</CardTitle>
          <CardDescription>All payout requests from users</CardDescription>
        </CardHeader>
        <CardContent>
          {!(payouts as any)?.length ? (
            <div className="text-center py-12 text-gray-500">
              <DollarSign className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg">No payout requests found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(payouts as any).map((payout: any) => (
                <div
                  key={payout.id}
                  className="border rounded-lg p-6 hover:shadow-md transition-shadow"
                  data-testid={`payout-${payout.id}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{payout.username}</h3>
                        <p className="text-sm text-gray-600">{payout.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">${parseFloat(payout.amount).toFixed(2)}</div>
                      <p className="text-sm text-gray-500">Requested amount</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Status</p>
                      {getStatusBadge(payout.status)}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Payment Method</p>
                      <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                        <CreditCard className="h-3 w-3" />
                        {payout.paymentMethod}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Request Date</p>
                      <p className="text-sm font-medium">
                        {format(new Date(payout.createdAt), "MMM dd, yyyy")}
                      </p>
                    </div>
                    {payout.processedAt && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Processed Date</p>
                        <p className="text-sm font-medium">
                          {format(new Date(payout.processedAt), "MMM dd, yyyy")}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Payment Details Section */}
                  {(payout.paymentMethod === 'bank_transfer' && payout.bankAccountHolderName) || 
                   (payout.paymentMethod === 'paypal' && payout.paypalEmail) ? (
                    <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                      <p className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        Payment Details
                      </p>
                      {payout.paymentMethod === 'bank_transfer' && (
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-xs text-blue-600 mb-1">Account Holder</p>
                            <p className="font-medium text-gray-900">{payout.bankAccountHolderName}</p>
                          </div>
                          <div>
                            <p className="text-xs text-blue-600 mb-1">Bank Name</p>
                            <p className="font-medium text-gray-900">{payout.bankName}</p>
                          </div>
                          <div>
                            <p className="text-xs text-blue-600 mb-1">Account Number</p>
                            <p className="font-mono font-medium text-gray-900">{payout.bankAccountNumber}</p>
                          </div>
                          <div>
                            <p className="text-xs text-blue-600 mb-1">Routing Number</p>
                            <p className="font-mono font-medium text-gray-900">{payout.bankRoutingNumber}</p>
                          </div>
                        </div>
                      )}
                      {payout.paymentMethod === 'paypal' && (
                        <div>
                          <p className="text-xs text-blue-600 mb-1">PayPal Email Address</p>
                          <p className="font-mono font-medium text-gray-900">{payout.paypalEmail}</p>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {payout.adminNotes && (
                    <div className="mb-4 p-3 bg-blue-50 rounded border border-blue-200">
                      <p className="text-xs text-blue-600 mb-1 font-semibold">Admin Notes</p>
                      <p className="text-sm text-gray-700">{payout.adminNotes}</p>
                    </div>
                  )}

                  {payout.failureReason && (
                    <div className="mb-4 p-3 bg-red-50 rounded border border-red-200">
                      <p className="text-xs text-red-600 mb-1 font-semibold">Rejection Reason</p>
                      <p className="text-sm text-gray-700">{payout.failureReason}</p>
                    </div>
                  )}

                  {payout.transactionId && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-1">Transaction ID</p>
                      <p className="text-sm font-mono text-gray-700">{payout.transactionId}</p>
                    </div>
                  )}

                  {payout.status === "pending" && (
                    <div className="flex gap-3 mt-4">
                      <Button
                        onClick={() => handleApprove(payout)}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        data-testid={`approve-payout-${payout.id}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve Payout
                      </Button>
                      <Button
                        onClick={() => handleReject(payout)}
                        variant="destructive"
                        className="flex-1"
                        data-testid={`reject-payout-${payout.id}`}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject Payout
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent data-testid="approve-dialog">
          <DialogHeader>
            <DialogTitle>Approve Payout</DialogTitle>
            <DialogDescription>
              Confirm payout approval for {selectedPayout?.username} - ${parseFloat(selectedPayout?.amount || 0).toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="transactionId">Transaction ID (Optional)</Label>
              <Input
                id="transactionId"
                placeholder="e.g., txn_1234567890"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                data-testid="input-transaction-id"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter the external transaction ID from your payment processor
              </p>
            </div>
            <div>
              <Label htmlFor="adminNotes">Admin Notes (Optional)</Label>
              <Textarea
                id="adminNotes"
                placeholder="Add any notes about this payout..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                data-testid="input-admin-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowApproveDialog(false)}
              data-testid="button-cancel-approve"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmApprove}
              className="bg-green-600 hover:bg-green-700"
              disabled={approveMutation.isPending}
              data-testid="button-confirm-approve"
            >
              {approveMutation.isPending ? "Processing..." : "Confirm Approval"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent data-testid="reject-dialog">
          <DialogHeader>
            <DialogTitle>Reject Payout</DialogTitle>
            <DialogDescription>
              Reject payout request for {selectedPayout?.username} - ${parseFloat(selectedPayout?.amount || 0).toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="failureReason">Rejection Reason (Optional)</Label>
              <Textarea
                id="failureReason"
                placeholder="Explain why this payout is being rejected..."
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                rows={3}
                data-testid="input-failure-reason"
              />
            </div>
            <div>
              <Label htmlFor="adminNotesReject">Admin Notes (Optional)</Label>
              <Textarea
                id="adminNotesReject"
                placeholder="Add any internal notes..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={2}
                data-testid="input-admin-notes-reject"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRejectDialog(false)}
              data-testid="button-cancel-reject"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmReject}
              variant="destructive"
              disabled={rejectMutation.isPending}
              data-testid="button-confirm-reject"
            >
              {rejectMutation.isPending ? "Processing..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
