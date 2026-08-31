import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertEmergencyContactSchema, type EmergencyContact, type InsertEmergencyContact } from "@shared/schema";
import { Plus, Phone, Edit, Trash2, Mail, Star, AlertCircle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EmergencyContacts() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);

  const { data: contacts = [], isLoading } = useQuery<EmergencyContact[]>({
    queryKey: ["/api/emergency-contacts"],
  });

  const form = useForm<InsertEmergencyContact>({
    resolver: zodResolver(insertEmergencyContactSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      relationship: "",
      phone: "",
      email: "",
      isPrimary: false,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertEmergencyContact) => {
      await apiRequest("/api/emergency-contacts", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Emergency contact added",
        description: "New emergency contact has been successfully added.",
      });
      setIsDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/emergency-contacts"] });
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
        description: error.message || "Failed to add emergency contact",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertEmergencyContact> }) => {
      await apiRequest(`/api/emergency-contacts/${id}`, "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Emergency contact updated",
        description: "Emergency contact has been successfully updated.",
      });
      setIsDialogOpen(false);
      setEditingContact(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/emergency-contacts"] });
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
        description: error.message || "Failed to update emergency contact",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/emergency-contacts/${id}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Emergency contact deleted",
        description: "Emergency contact has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/emergency-contacts"] });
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
        description: error.message || "Failed to delete emergency contact",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertEmergencyContact) => {
    if (editingContact) {
      updateMutation.mutate({ id: editingContact.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (contact: EmergencyContact) => {
    setEditingContact(contact);
    form.reset({
      firstName: contact.firstName,
      lastName: contact.lastName,
      relationship: contact.relationship,
      phone: contact.phone,
      email: contact.email || "",
      isPrimary: contact.isPrimary || false,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this emergency contact?")) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingContact(null);
    form.reset();
  };

  const relationshipOptions = [
    "Spouse",
    "Child",
    "Parent",
    "Sibling",
    "Other Family",
    "Friend",
    "Attorney",
    "Doctor",
    "Financial Advisor",
    "Other"
  ];

  const primaryContact = contacts.find(contact => contact.isPrimary);

  if (isLoading) {
    return <div>Loading emergency contacts...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Emergency Contacts</h1>
          <p className="text-sm sm:text-base text-gray-600">Manage the people who should be contacted in case of an emergency</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto" data-testid="button-add-emergency-contact">
              <Plus className="h-4 w-4 mr-2" />
              Add Contact
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingContact ? "Edit Emergency Contact" : "Add New Emergency Contact"}
              </DialogTitle>
              <DialogDescription>
                {editingContact 
                  ? "Update the emergency contact information below."
                  : "Enter the details of the person who should be contacted in case of an emergency."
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
                <Label htmlFor="phone">Phone Number</Label>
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

              <div className="flex items-center space-x-2">
                <Switch
                  id="isPrimary"
                  checked={!!form.watch("isPrimary")}
                  onCheckedChange={(checked) => form.setValue("isPrimary", checked)}
                />
                <Label htmlFor="isPrimary">Set as primary contact</Label>
              </div>
              {form.watch("isPrimary") && primaryContact && !editingContact && (
                <p className="text-sm text-amber-600">
                  Note: Setting this as primary will remove the primary status from the current primary contact.
                </p>
              )}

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
                    : editingContact ? "Update Contact" : "Add Contact"
                  }
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {contacts.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 sm:py-16 px-4">
              <AlertCircle className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No emergency contacts yet</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4">
                Add trusted individuals who can be contacted in case of an emergency or to handle your affairs.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Emergency Contact
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Primary Contact Alert */}
          {primaryContact && (
            <Card className="mb-6 bg-blue-50 border-blue-200">
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex items-center">
                  <Star className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 mr-3" />
                  <div>
                    <h4 className="text-xs sm:text-sm font-medium text-blue-900">Primary Emergency Contact</h4>
                    <p className="text-xs sm:text-sm text-blue-700">
                      {primaryContact.firstName} {primaryContact.lastName} ({primaryContact.phone})
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {contacts.map((contact) => (
              <Card key={contact.id} className={contact.isPrimary ? "border-blue-300 bg-blue-50" : ""}>
                <CardHeader className="pb-3 sm:pb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-primary">
                        <Phone className="h-6 w-6 sm:h-8 sm:w-8" />
                      </div>
                      <div>
                        <CardTitle className="text-base sm:text-lg flex items-center">
                          {contact.firstName} {contact.lastName}
                          {contact.isPrimary && (
                            <Star className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 ml-2 fill-current" />
                          )}
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm">{contact.relationship}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex items-center text-gray-600">
                      <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      {contact.phone}
                    </div>
                    {contact.email && (
                      <div className="flex items-center text-gray-600">
                        <Mail className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                        {contact.email}
                      </div>
                    )}
                    {contact.isPrimary && (
                      <div className="flex items-center text-blue-600 font-medium">
                        <Star className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                        Primary Contact
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end space-x-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(contact)}
                    >
                      <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(contact.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
