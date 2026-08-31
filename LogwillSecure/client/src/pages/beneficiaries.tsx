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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertBeneficiarySchema, type Beneficiary, type InsertBeneficiary } from "@shared/schema";
import { Plus, Users, Edit, Trash2, Phone, Mail, MapPin } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Beneficiaries() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBeneficiary, setEditingBeneficiary] = useState<Beneficiary | null>(null);

  const { data: beneficiaries = [], isLoading } = useQuery<Beneficiary[]>({
    queryKey: ["/api/beneficiaries"],
  });

  const form = useForm<InsertBeneficiary>({
    resolver: zodResolver(insertBeneficiarySchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      relationship: "",
      email: "",
      phone: "",
      address: "",
      percentage: 0,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertBeneficiary) => {
      await apiRequest("/api/beneficiaries", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Beneficiary added",
        description: "New beneficiary has been successfully added.",
      });
      setIsDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/beneficiaries"] });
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
        description: error.message || "Failed to add beneficiary",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertBeneficiary> }) => {
      await apiRequest(`/api/beneficiaries/${id}`, "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Beneficiary updated",
        description: "Beneficiary has been successfully updated.",
      });
      setIsDialogOpen(false);
      setEditingBeneficiary(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/beneficiaries"] });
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
        description: error.message || "Failed to update beneficiary",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/beneficiaries/${id}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Beneficiary deleted",
        description: "Beneficiary has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/beneficiaries"] });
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
        description: error.message || "Failed to delete beneficiary",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertBeneficiary) => {
    if (editingBeneficiary) {
      updateMutation.mutate({ id: editingBeneficiary.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (beneficiary: Beneficiary) => {
    setEditingBeneficiary(beneficiary);
    form.reset({
      firstName: beneficiary.firstName,
      lastName: beneficiary.lastName,
      relationship: beneficiary.relationship,
      email: beneficiary.email || "",
      phone: beneficiary.phone || "",
      address: beneficiary.address || "",
      percentage: beneficiary.percentage || 0,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this beneficiary?")) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingBeneficiary(null);
    form.reset();
  };

  const relationshipOptions = [
    "Spouse",
    "Child",
    "Parent",
    "Sibling",
    "Grandchild",
    "Grandparent",
    "Other Family",
    "Friend",
    "Organization"
  ];

  if (isLoading) {
    return <div>Loading beneficiaries...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Beneficiaries</h1>
          <p className="text-sm sm:text-base text-gray-600">Manage the people and organizations who will inherit your estate</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto" data-testid="button-add-beneficiary">
              <Plus className="h-4 w-4 mr-2" />
              Add Beneficiary
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBeneficiary ? "Edit Beneficiary" : "Add New Beneficiary"}
              </DialogTitle>
              <DialogDescription>
                {editingBeneficiary 
                  ? "Update the beneficiary information below."
                  : "Enter the details of the person or organization you want to add as a beneficiary."
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pb-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    {...form.register("firstName")}
                    placeholder="Enter first name"
                  />
                  {form.formState.errors.firstName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.firstName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    {...form.register("lastName")}
                    placeholder="Enter last name"
                  />
                  {form.formState.errors.lastName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="relationship">Relationship</Label>
                  <Select
                    onValueChange={(value) => form.setValue("relationship", value)}
                    value={form.watch("relationship")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship" />
                    </SelectTrigger>
                    <SelectContent>
                      {relationshipOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.relationship && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.relationship.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="percentage">Inheritance Percentage</Label>
                  <Input
                    id="percentage"
                    type="number"
                    min="0"
                    max="100"
                    {...form.register("percentage", { valueAsNumber: true })}
                    placeholder="0"
                  />
                  {form.formState.errors.percentage && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.percentage.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register("email")}
                    placeholder="Enter email address"
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="phone">Phone (Optional)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    {...form.register("phone")}
                    placeholder="Enter phone number"
                  />
                  {form.formState.errors.phone && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address (Optional)</Label>
                <Textarea
                  id="address"
                  {...form.register("address")}
                  placeholder="Enter full address"
                  rows={3}
                />
                {form.formState.errors.address && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.address.message}
                  </p>
                )}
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
                    : editingBeneficiary ? "Update Beneficiary" : "Add Beneficiary"
                  }
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {beneficiaries.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 sm:py-16 px-4">
              <Users className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No beneficiaries yet</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4">
                Start building your legacy by adding the people and organizations that matter to you.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Beneficiary
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {beneficiaries.map((beneficiary) => (
            <Card key={beneficiary.id}>
              <CardHeader className="pb-3 sm:pb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base sm:text-lg">
                      {beneficiary.firstName} {beneficiary.lastName}
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">{beneficiary.relationship}</CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-xl sm:text-2xl font-bold text-primary">
                      {beneficiary.percentage || 0}%
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-xs sm:text-sm">
                  {beneficiary.email && (
                    <div className="flex items-center text-gray-600">
                      <Mail className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {beneficiary.email}
                    </div>
                  )}
                  {beneficiary.phone && (
                    <div className="flex items-center text-gray-600">
                      <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {beneficiary.phone}
                    </div>
                  )}
                  {beneficiary.address && (
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {beneficiary.address}
                    </div>
                  )}
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(beneficiary)}
                  >
                    <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(beneficiary.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
