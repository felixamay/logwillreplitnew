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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertLastKnownLocationSchema, type LastKnownLocation, type InsertLastKnownLocation } from "@shared/schema";
import { Plus, MapPin, Home, Building2, Clock, Edit, Trash2, Phone, User, AlertCircle, CheckCircle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function LastKnownLocationPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<LastKnownLocation | null>(null);

  const form = useForm<InsertLastKnownLocation>({
    resolver: zodResolver(insertLastKnownLocationSchema),
    defaultValues: {
      locationName: "",
      address: "",
      locationType: "",
      contactPerson: "",
      contactPhone: "",
      accessInstructions: "",
      emergencyInfo: "",
      lastVisited: undefined,
      isActive: true,
    },
  });

  const { data: locations = [], isLoading } = useQuery<LastKnownLocation[]>({
    queryKey: ["/api/last-known-locations"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertLastKnownLocation) => {
      return await apiRequest("/api/last-known-locations", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Location added",
        description: "Your location has been successfully added.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/last-known-locations"] });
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
        description: error.message || "Failed to add location",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: InsertLastKnownLocation }) => {
      return await apiRequest(`/api/last-known-locations/${id}`, "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Location updated",
        description: "Your location has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/last-known-locations"] });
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
        description: error.message || "Failed to update location",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/last-known-locations/${id}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Location deleted",
        description: "Location has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/last-known-locations"] });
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
        description: error.message || "Failed to delete location",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertLastKnownLocation) => {
    if (editingLocation) {
      updateMutation.mutate({ id: editingLocation.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (location: LastKnownLocation) => {
    setEditingLocation(location);
    form.reset({
      locationName: location.locationName,
      address: location.address,
      locationType: location.locationType,
      contactPerson: location.contactPerson || "",
      contactPhone: location.contactPhone || "",
      accessInstructions: location.accessInstructions || "",
      emergencyInfo: location.emergencyInfo || "",
      lastVisited: location.lastVisited ? new Date(location.lastVisited) : undefined,
      isActive: location.isActive ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this location?")) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingLocation(null);
    form.reset();
  };

  const getLocationIcon = (locationType: string) => {
    switch (locationType.toLowerCase()) {
      case "home": return <Home className="h-5 w-5" />;
      case "work": return <Building2 className="h-5 w-5" />;
      case "emergency": return <AlertCircle className="h-5 w-5" />;
      default: return <MapPin className="h-5 w-5" />;
    }
  };

  const getLocationTypeColor = (locationType: string) => {
    switch (locationType.toLowerCase()) {
      case "home": return "bg-blue-100 text-blue-800 border-blue-200";
      case "work": return "bg-purple-100 text-purple-800 border-purple-200";
      case "emergency": return "bg-red-100 text-red-800 border-red-200";
      case "frequent": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const locationTypes = [
    "Home",
    "Work",
    "Frequent",
    "Emergency"
  ];

  // Group locations by type
  const groupedLocations = locations.reduce((acc, location) => {
    const type = location.locationType || "other";
    if (!acc[type]) acc[type] = [];
    acc[type].push(location);
    return acc;
  }, {} as Record<string, LastKnownLocation[]>);

  const activeLocations = locations.filter((loc: LastKnownLocation) => loc.isActive);
  const recentlyVisited = locations.filter((loc: LastKnownLocation) => 
    loc.lastVisited && new Date(loc.lastVisited) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;

  if (isLoading) {
    return <div>Loading locations...</div>;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Last Known Locations</h1>
          <p className="text-sm sm:text-base text-gray-600">Track important places for emergency contacts and estate management</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto" data-testid="button-add-location">
              <Plus className="h-4 w-4 mr-2" />
              Add Location
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingLocation ? "Edit Location" : "Add New Location"}
              </DialogTitle>
              <DialogDescription>
                {editingLocation 
                  ? "Update your location information."
                  : "Add a location that's important for your estate planning and emergency contacts."
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pb-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="locationName">Location Name</Label>
                  <Input
                    id="locationName"
                    {...form.register("locationName")}
                    placeholder="Home, Office, Parents' House, etc."
                  />
                  {form.formState.errors.locationName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.locationName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="locationType">Location Type</Label>
                  <Select 
                    value={form.watch("locationType")} 
                    onValueChange={(value) => form.setValue("locationType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location type" />
                    </SelectTrigger>
                    <SelectContent>
                      {locationTypes.map((type) => (
                        <SelectItem key={type} value={type.toLowerCase()}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.locationType && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.locationType.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="address">Full Address</Label>
                <Textarea
                  id="address"
                  {...form.register("address")}
                  placeholder="Street address, city, state, zip code"
                  rows={2}
                />
                {form.formState.errors.address && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contactPerson">Contact Person (Optional)</Label>
                  <Input
                    id="contactPerson"
                    {...form.register("contactPerson")}
                    placeholder="Name of local contact"
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Contact Phone (Optional)</Label>
                  <Input
                    id="contactPhone"
                    type="tel"
                    {...form.register("contactPhone")}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="lastVisited">Last Visited (Optional)</Label>
                <Input
                  id="lastVisited"
                  type="date"
                  {...form.register("lastVisited", { valueAsDate: true })}
                />
              </div>

              <div>
                <Label htmlFor="accessInstructions">Access Instructions (Optional)</Label>
                <Textarea
                  id="accessInstructions"
                  {...form.register("accessInstructions")}
                  placeholder="How to access this location, key location, security codes, etc."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="emergencyInfo">Emergency Information (Optional)</Label>
                <Textarea
                  id="emergencyInfo"
                  {...form.register("emergencyInfo")}
                  placeholder="Important emergency details, medical information, special instructions"
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={!!form.watch("isActive")}
                  onCheckedChange={(checked) => form.setValue("isActive", checked)}
                />
                <Label htmlFor="isActive">Active location (currently relevant)</Label>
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
                    : editingLocation ? "Update Location" : "Add Location"
                  }
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Location Overview */}
      {locations.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Total Locations</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">{locations.length}</p>
                </div>
                <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Active Locations</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">{activeLocations.length}</p>
                </div>
                <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Recently Visited</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">{recentlyVisited}</p>
                </div>
                <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Emergency Locations</p>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900">
                    {(groupedLocations.emergency || []).length}
                  </p>
                </div>
                <AlertCircle className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {locations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 sm:py-16 px-4">
            <MapPin className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No locations yet</h3>
            <p className="text-sm sm:text-base text-gray-500 text-center mb-6 max-w-md">
              Start tracking important locations to help your emergency contacts and beneficiaries 
              know where to find you or access important places.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Location
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Locations by Type */}
          {["home", "work", "emergency", "frequent"].map((type) => {
            const typeLocations = groupedLocations[type] || [];
            if (typeLocations.length === 0) return null;

            return (
              <Card key={type}>
                <CardHeader className="pb-3 sm:pb-6">
                  <CardTitle className="flex items-center gap-2 capitalize text-base sm:text-lg">
                    {getLocationIcon(type)}
                    {type} Locations
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    {type === "home" && "Your primary and secondary residences"}
                    {type === "work" && "Professional and business locations"}
                    {type === "emergency" && "Critical locations for emergency situations"}
                    {type === "frequent" && "Places you visit regularly"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {typeLocations.map((location: LastKnownLocation) => (
                      <Card key={location.id} className="border border-gray-200">
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-3 gap-2">
                            <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg flex-shrink-0">
                                {getLocationIcon(location.locationType)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-sm sm:text-base text-gray-900 truncate">{location.locationName}</h4>
                                <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">{location.address}</p>
                              </div>
                            </div>
                            <div className="flex space-x-1 flex-shrink-0">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(location)}
                                data-testid={`button-edit-${location.id}`}
                              >
                                <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(location.id)}
                                data-testid={`button-delete-${location.id}`}
                              >
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-2 text-xs sm:text-sm">
                            {location.contactPerson && (
                              <div className="flex items-center gap-2">
                                <User className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                                <span className="text-gray-600">Contact:</span>
                                <span className="font-medium truncate">{location.contactPerson}</span>
                              </div>
                            )}
                            {location.contactPhone && (
                              <div className="flex items-center gap-2">
                                <Phone className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                                <span className="text-gray-600">Phone:</span>
                                <span className="font-medium">{location.contactPhone}</span>
                              </div>
                            )}
                            {location.lastVisited && (
                              <div className="flex items-center gap-2">
                                <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                                <span className="text-gray-600">Last visited:</span>
                                <span className="font-medium">
                                  {new Date(location.lastVisited).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t">
                            <Badge 
                              variant="outline" 
                              className={`${getLocationTypeColor(location.locationType)} text-xs`}
                            >
                              {location.locationType}
                            </Badge>
                            {location.isActive && (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Active
                              </Badge>
                            )}
                          </div>

                          {(location.accessInstructions || location.emergencyInfo) && (
                            <>
                              <Separator className="my-3" />
                              <div className="space-y-2">
                                {location.accessInstructions && (
                                  <div>
                                    <p className="text-xs text-gray-600 mb-1">Access Instructions:</p>
                                    <p className="text-xs sm:text-sm text-gray-700 break-words">{location.accessInstructions}</p>
                                  </div>
                                )}
                                {location.emergencyInfo && (
                                  <div>
                                    <p className="text-xs text-gray-600 mb-1">Emergency Info:</p>
                                    <p className="text-xs sm:text-sm text-gray-700 break-words">{location.emergencyInfo}</p>
                                  </div>
                                )}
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

          {/* Other locations */}
          {Object.keys(groupedLocations).filter(type => !["home", "work", "emergency", "frequent"].includes(type)).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Other Locations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(groupedLocations)
                    .filter(([type]) => !["home", "work", "emergency", "frequent"].includes(type))
                    .flatMap(([_, typeLocations]) => typeLocations)
                    .map((location) => (
                      <Card key={location.id} className="border border-gray-200">
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-primary/10 rounded-lg">
                                <MapPin className="h-5 w-5" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{location.locationName}</h4>
                                <p className="text-sm text-gray-600">{location.address}</p>
                              </div>
                            </div>
                            <div className="flex space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(location)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(location.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}