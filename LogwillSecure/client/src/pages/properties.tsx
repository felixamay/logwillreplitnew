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
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertPropertySchema, type Property, type InsertProperty } from "@shared/schema";
import { Plus, Home, Edit, Trash2, MapPin, DollarSign, Building, TrendingUp, Calendar, Archive, Eye } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Properties() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ["/api/properties"],
  });

  const form = useForm<InsertProperty>({
    resolver: zodResolver(insertPropertySchema),
    defaultValues: {
      name: "",
      address: "",
      propertyType: "",
      estimatedValue: 0,
      description: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertProperty) => {
      await apiRequest("/api/properties", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Property added",
        description: "New property has been successfully added.",
      });
      setIsDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to add property",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertProperty> }) => {
      await apiRequest(`/api/properties/${id}`, "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Property updated",
        description: "Property has been successfully updated.",
      });
      setIsDialogOpen(false);
      setEditingProperty(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update property",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/properties/${id}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Property deleted",
        description: "Property has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to delete property",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertProperty) => {
    if (editingProperty) {
      updateMutation.mutate({ id: editingProperty.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (property: Property) => {
    setEditingProperty(property);
    form.reset({
      name: property.name,
      address: property.address,
      propertyType: property.propertyType,
      estimatedValue: property.estimatedValue || 0,
      description: property.description || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this property?")) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingProperty(null);
    form.reset();
  };

  const propertyTypes = [
    "House",
    "Apartment",
    "Condominium",
    "Townhouse",
    "Land",
    "Commercial",
    "Industrial",
    "Other"
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return <div>Loading properties...</div>;
  }

  // Calculate totals
  const totalValue = properties.reduce((sum, property) => sum + (property.estimatedValue || 0), 0);
  const propertyTypeCount = properties.reduce((acc, property) => {
    acc[property.propertyType] = (acc[property.propertyType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Properties</h1>
          <p className="text-sm sm:text-base text-gray-600">Track and manage your real estate and property assets</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto" data-testid="button-add-property">
              <Plus className="h-4 w-4 mr-2" />
              Add Property
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProperty ? "Edit Property" : "Add New Property"}
              </DialogTitle>
              <DialogDescription>
                {editingProperty 
                  ? "Update the property information below."
                  : "Enter the details of the property you want to add to your estate."
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pb-2">
              <div>
                <Label htmlFor="name">Property Name</Label>
                <Input
                  id="name"
                  {...form.register("name")}
                  placeholder="e.g., Family Home, Downtown Condo"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  {...form.register("address")}
                  placeholder="Enter the full property address"
                  rows={3}
                />
                {form.formState.errors.address && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="propertyType">Property Type</Label>
                  <Select
                    onValueChange={(value) => form.setValue("propertyType", value)}
                    value={form.watch("propertyType")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select property type" />
                    </SelectTrigger>
                    <SelectContent>
                      {propertyTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.propertyType && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.propertyType.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="estimatedValue">Estimated Value (USD)</Label>
                  <Input
                    id="estimatedValue"
                    type="number"
                    min="0"
                    step="1000"
                    {...form.register("estimatedValue", { valueAsNumber: true })}
                    placeholder="0"
                  />
                  {form.formState.errors.estimatedValue && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.estimatedValue.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  {...form.register("description")}
                  placeholder="Additional details about the property"
                  rows={3}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.description.message}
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
                    : editingProperty ? "Update Property" : "Add Property"
                  }
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {properties.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 sm:py-16 px-4">
              <Home className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No properties yet</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4">
                Start cataloging your real estate assets to ensure they're properly included in your estate plan.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Property
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {properties.map((property) => (
            <Card key={property.id}>
              <CardHeader className="pb-3 sm:pb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-primary">
                      <Building className="h-6 w-6 sm:h-8 sm:w-8" />
                    </div>
                    <div>
                      <CardTitle className="text-base sm:text-lg">{property.name}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">{property.propertyType}</CardDescription>
                    </div>
                  </div>
                  {property.estimatedValue && property.estimatedValue > 0 && (
                    <div className="text-right">
                      <p className="text-base sm:text-lg font-bold text-green-600">
                        {formatCurrency(property.estimatedValue)}
                      </p>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex items-start text-gray-600">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-2">{property.address}</span>
                  </div>
                  {property.description && (
                    <p className="text-gray-600 text-xs sm:text-sm line-clamp-2 mt-2">
                      {property.description}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(property)}
                  >
                    <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(property.id)}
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

      {/* Summary Card */}
      {properties.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Portfolio Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="text-center">
                <p className="text-xl sm:text-2xl font-bold text-primary">{properties.length}</p>
                <p className="text-xs sm:text-sm text-gray-600">Total Properties</p>
              </div>
              <div className="text-center">
                <p className="text-xl sm:text-2xl font-bold text-green-600">
                  {formatCurrency(
                    properties.reduce((sum, property) => sum + (property.estimatedValue || 0), 0)
                  )}
                </p>
                <p className="text-xs sm:text-sm text-gray-600">Total Estimated Value</p>
              </div>
              <div className="text-center">
                <p className="text-xl sm:text-2xl font-bold text-blue-600">
                  {[...new Set(properties.map(p => p.propertyType))].length}
                </p>
                <p className="text-xs sm:text-sm text-gray-600">Property Types</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
