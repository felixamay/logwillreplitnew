import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertDigitalAccountSchema, type DigitalAccount, type InsertDigitalAccount } from "@shared/schema";
import { Plus, Smartphone, Shield, Edit, Trash2, Key, Globe, Mail, CreditCard, Users, Music, Video, Cloud } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function DigitalAccounts() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<DigitalAccount | null>(null);

  const form = useForm<InsertDigitalAccount>({
    resolver: zodResolver(insertDigitalAccountSchema),
    defaultValues: {
      platform: "",
      accountType: "",
      username: "",
      email: "",
      accountUrl: "",
      recoveryMethod: "",
      recoveryContact: "",
      hasPasswordManager: false,
      passwordManagerName: "",
      notes: "",
      priority: "medium",
    },
  });

  const { data: accounts = [], isLoading } = useQuery<DigitalAccount[]>({
    queryKey: ["/api/digital-accounts"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertDigitalAccount) => {
      return await apiRequest("/api/digital-accounts", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Digital account added",
        description: "Your digital account has been successfully added.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/digital-accounts"] });
      closeDialog();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to add digital account",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: InsertDigitalAccount }) => {
      return await apiRequest(`/api/digital-accounts/${id}`, "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Digital account updated",
        description: "Your digital account has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/digital-accounts"] });
      closeDialog();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update digital account",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/digital-accounts/${id}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Digital account deleted",
        description: "Digital account has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/digital-accounts"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to delete digital account",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertDigitalAccount) => {
    if (editingAccount) {
      updateMutation.mutate({ id: editingAccount.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (account: DigitalAccount) => {
    setEditingAccount(account);
    form.reset({
      platform: account.platform,
      accountType: account.accountType,
      username: account.username || "",
      email: account.email || "",
      accountUrl: account.accountUrl || "",
      recoveryMethod: account.recoveryMethod || "",
      recoveryContact: account.recoveryContact || "",
      hasPasswordManager: account.hasPasswordManager || false,
      passwordManagerName: account.passwordManagerName || "",
      notes: account.notes || "",
      priority: account.priority || "medium",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this digital account?")) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingAccount(null);
    form.reset();
  };

  const getAccountIcon = (accountType: string) => {
    switch (accountType.toLowerCase()) {
      case "email": return <Mail className="h-5 w-5" />;
      case "social": return <Users className="h-5 w-5" />;
      case "financial": return <CreditCard className="h-5 w-5" />;
      case "streaming": return <Video className="h-5 w-5" />;
      case "music": return <Music className="h-5 w-5" />;
      case "cloud": return <Cloud className="h-5 w-5" />;
      default: return <Globe className="h-5 w-5" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const accountTypes = [
    "Email",
    "Social",
    "Financial",
    "Streaming",
    "Music",
    "Cloud Storage",
    "Shopping",
    "Work",
    "Gaming",
    "Other"
  ];

  const priorities = [
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" }
  ];

  // Group accounts by priority for better organization
  const groupedAccounts = accounts.reduce((acc: any, account: DigitalAccount) => {
    const priority = account.priority || "medium";
    if (!acc[priority]) acc[priority] = [];
    acc[priority].push(account);
    return acc;
  }, {});

  if (isLoading) {
    return <div>Loading digital accounts...</div>;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Digital Accounts</h1>
          <p className="text-sm sm:text-base text-gray-600">Manage your digital legacy and account recovery information</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto" data-testid="button-add-account">
              <Plus className="h-4 w-4 mr-2" />
              Add Account
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingAccount ? "Edit Digital Account" : "Add New Digital Account"}
              </DialogTitle>
              <DialogDescription>
                {editingAccount 
                  ? "Update your digital account information."
                  : "Add a digital account to help with estate management and recovery."
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pb-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="platform">Platform/Service</Label>
                  <Input
                    id="platform"
                    {...form.register("platform")}
                    placeholder="Google, Apple, Facebook, etc."
                  />
                  {form.formState.errors.platform && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.platform.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="accountType">Account Type</Label>
                  <Select 
                    value={form.watch("accountType")} 
                    onValueChange={(value) => form.setValue("accountType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account type" />
                    </SelectTrigger>
                    <SelectContent>
                      {accountTypes.map((type) => (
                        <SelectItem key={type} value={type.toLowerCase()}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.accountType && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.accountType.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="username">Username (Optional)</Label>
                  <Input
                    id="username"
                    {...form.register("username")}
                    placeholder="Your username or handle"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register("email")}
                    placeholder="Associated email address"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="accountUrl">Account URL (Optional)</Label>
                <Input
                  id="accountUrl"
                  type="url"
                  {...form.register("accountUrl")}
                  placeholder="https://..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="recoveryMethod">Recovery Method</Label>
                  <Input
                    id="recoveryMethod"
                    {...form.register("recoveryMethod")}
                    placeholder="Backup email, phone, recovery codes"
                  />
                </div>
                <div>
                  <Label htmlFor="recoveryContact">Recovery Contact</Label>
                  <Input
                    id="recoveryContact"
                    {...form.register("recoveryContact")}
                    placeholder="backup@email.com or +1234567890"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasPasswordManager"
                  checked={!!form.watch("hasPasswordManager")}
                  onCheckedChange={(checked) => form.setValue("hasPasswordManager", !!checked)}
                />
                <Label htmlFor="hasPasswordManager">Uses Password Manager</Label>
              </div>

              {form.watch("hasPasswordManager") && (
                <div>
                  <Label htmlFor="passwordManagerName">Password Manager Name</Label>
                  <Input
                    id="passwordManagerName"
                    {...form.register("passwordManagerName")}
                    placeholder="1Password, LastPass, Bitwarden, etc."
                  />
                </div>
              )}

              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select 
                  value={form.watch("priority") ?? undefined} 
                  onValueChange={(value) => form.setValue("priority", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map((priority) => (
                      <SelectItem key={priority.value} value={priority.value}>
                        {priority.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  {...form.register("notes")}
                  placeholder="Additional information, special instructions, etc."
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending 
                    ? "Saving..." 
                    : editingAccount ? "Update Account" : "Add Account"
                  }
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Security Overview */}
      {accounts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Total Accounts</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">{accounts.length}</p>
                </div>
                <Smartphone className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">High Priority</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">
                    {(groupedAccounts.high || []).length}
                  </p>
                </div>
                <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">With Password Manager</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">
                    {accounts.filter((acc: DigitalAccount) => acc.hasPasswordManager).length}
                  </p>
                </div>
                <Key className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Recovery Methods</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">
                    {accounts.filter((acc: DigitalAccount) => acc.recoveryMethod).length}
                  </p>
                </div>
                <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {accounts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 sm:py-16 px-4">
            <Smartphone className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No digital accounts yet</h3>
            <p className="text-sm sm:text-base text-gray-500 text-center mb-6 max-w-md">
              Start cataloging your digital accounts to help your beneficiaries access important 
              online services and digital assets.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Account
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Accounts by Priority */}
          {["high", "medium", "low"].map((priority) => {
            const priorityAccounts = groupedAccounts[priority] || [];
            if (priorityAccounts.length === 0) return null;

            return (
              <Card key={priority}>
                <CardHeader className="pb-3 sm:pb-6">
                  <CardTitle className="flex items-center gap-2 capitalize text-base sm:text-lg">
                    {priority === "high" && <Shield className="h-5 w-5 text-red-600" />}
                    {priority === "medium" && <Key className="h-5 w-5 text-yellow-600" />}
                    {priority === "low" && <Globe className="h-5 w-5 text-green-600" />}
                    {priority} Priority Accounts
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    {priority === "high" && "Critical accounts requiring immediate attention"}
                    {priority === "medium" && "Important accounts for regular use"}
                    {priority === "low" && "Less critical but valuable accounts"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {priorityAccounts.map((account: DigitalAccount) => (
                      <Card key={account.id} className="border border-gray-200">
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-3 gap-2">
                            <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg flex-shrink-0">
                                {getAccountIcon(account.accountType)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-sm sm:text-base text-gray-900 truncate">{account.platform}</h4>
                                <p className="text-xs sm:text-sm text-gray-600 capitalize">{account.accountType}</p>
                              </div>
                            </div>
                            <div className="flex space-x-1 flex-shrink-0">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(account)}
                                data-testid={`button-edit-${account.id}`}
                              >
                                <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(account.id)}
                                data-testid={`button-delete-${account.id}`}
                              >
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-2 text-xs sm:text-sm">
                            {account.username && (
                              <div className="flex justify-between gap-2">
                                <span className="text-gray-600 flex-shrink-0">Username:</span>
                                <span className="font-medium truncate text-right">{account.username}</span>
                              </div>
                            )}
                            {account.email && (
                              <div className="flex justify-between gap-2">
                                <span className="text-gray-600 flex-shrink-0">Email:</span>
                                <span className="font-medium truncate text-right">{account.email}</span>
                              </div>
                            )}
                            {account.recoveryMethod && (
                              <div className="flex justify-between gap-2">
                                <span className="text-gray-600 flex-shrink-0">Recovery:</span>
                                <span className="font-medium truncate text-right">{account.recoveryMethod}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t">
                            <Badge 
                              variant="outline" 
                              className={`${getPriorityColor(account.priority || "medium")} text-xs`}
                            >
                              {account.priority || "medium"} priority
                            </Badge>
                            {account.hasPasswordManager && (
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                                <Key className="h-3 w-3 mr-1" />
                                Password Manager
                              </Badge>
                            )}
                          </div>

                          {account.notes && (
                            <>
                              <Separator className="my-3" />
                              <div>
                                <p className="text-xs text-gray-600 mb-1">Notes:</p>
                                <p className="text-xs sm:text-sm text-gray-700 break-words">{account.notes}</p>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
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