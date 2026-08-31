import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  UserCog, 
  Plus, 
  Edit, 
  Trash2, 
  Mail, 
  Building2, 
  MapPin, 
  CheckCircle2, 
  XCircle,
  Users,
  Search,
  Filter
} from "lucide-react";

interface Lawyer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  firm?: string;
  state: string;
  specializations: string[];
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface Assignment {
  id: number;
  status: string;
  assignedAt: string;
  acceptedAt?: string;
  notes?: string;
  user: User;
  lawyer: Lawyer;
}

const specializations = [
  "Estate Planning",
  "Wills and Trusts",
  "Probate Law",
  "Tax Planning",
  "Business Law",
  "Elder Law",
  "Real Estate Law",
  "Asset Protection",
  "Family Law",
  "Guardianship"
];

const states = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

export default function AdminLawyerManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVerified, setFilterVerified] = useState<"all" | "verified" | "unverified">("all");

  // Fetch lawyers
  const { data: lawyersResponse, isLoading: lawyersLoading } = useQuery<any>({
    queryKey: ["/api/admin/lawyers"],
    queryFn: async () => {
      const response = await fetch("/api/admin/lawyers", {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to fetch lawyers');
      }
      return await response.json();
    },
  });

  const lawyers = Array.isArray(lawyersResponse) ? lawyersResponse : [];

  // Fetch all users for assignment
  const { data: usersResponse } = useQuery<any>({
    queryKey: ["/api/admin/users"],
    queryFn: async () => {
      const response = await fetch("/api/admin/users", {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      return await response.json();
    },
  });

  const users = Array.isArray(usersResponse) ? usersResponse : [];

  // Fetch assignments
  const { data: assignmentsResponse } = useQuery<any>({
    queryKey: ["/api/admin/assignments"],
    queryFn: async () => {
      const response = await fetch("/api/admin/assignments", {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to fetch assignments');
      }
      return await response.json();
    },
  });

  const assignments = Array.isArray(assignmentsResponse) ? assignmentsResponse : [];

  // Create lawyer mutation
  const createLawyerMutation = useMutation({
    mutationFn: async (lawyerData: Omit<Lawyer, 'id' | 'createdAt' | 'updatedAt'>) => {
      const response = await apiRequest("/api/admin/lawyers", "POST", lawyerData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lawyers"] });
      toast({
        title: "Lawyer Added",
        description: "The lawyer has been successfully added to the system.",
      });
      setIsEditDialogOpen(false);
      setSelectedLawyer(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update lawyer mutation
  const updateLawyerMutation = useMutation({
    mutationFn: async ({ id, ...lawyerData }: Partial<Lawyer> & { id: string }) => {
      const response = await apiRequest(`/api/admin/lawyers/${id}`, "PUT", lawyerData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lawyers"] });
      toast({
        title: "Lawyer Updated",
        description: "The lawyer information has been successfully updated.",
      });
      setIsEditDialogOpen(false);
      setSelectedLawyer(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete lawyer mutation
  const deleteLawyerMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest(`/api/admin/lawyers/${id}`, "DELETE");
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lawyers"] });
      toast({
        title: "Lawyer Removed",
        description: "The lawyer has been successfully removed from the system.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Assign lawyer mutation
  const assignLawyerMutation = useMutation({
    mutationFn: async ({ lawyerId, userId, notes }: { lawyerId: string; userId: string; notes?: string }) => {
      console.log("Assignment mutation called with:", { lawyerId, userId, notes });
      const response = await apiRequest("/api/admin/assignments", "POST", { 
        clientId: userId, // Server expects 'clientId', not 'userId'
        lawyerId, 
        notes,
        status: "pending" 
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/assignments"] });
      toast({
        title: "Lawyer Assigned",
        description: "The lawyer has been successfully assigned to the user.",
      });
      setIsAssignDialogOpen(false);
      setSelectedLawyer(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const filteredLawyers = lawyers.filter((lawyer: Lawyer) => {
    const matchesSearch = 
      `${lawyer.firstName} ${lawyer.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lawyer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lawyer.firm?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesVerified = 
      filterVerified === "all" ||
      (filterVerified === "verified" && lawyer.isVerified) ||
      (filterVerified === "unverified" && !lawyer.isVerified);

    return matchesSearch && matchesVerified;
  });

  const getAssignmentCount = (lawyerId: string) => {
    return assignments.filter((assignment: Assignment) => 
      assignment.lawyer.id === lawyerId && assignment.status === 'accepted'
    ).length;
  };

  const handleEditLawyer = (lawyer: Lawyer) => {
    setSelectedLawyer(lawyer);
    setIsEditDialogOpen(true);
  };

  const handleCreateLawyer = () => {
    setSelectedLawyer(null);
    setIsEditDialogOpen(true);
  };

  const handleAssignLawyer = (lawyer: Lawyer) => {
    setSelectedLawyer(lawyer);
    setIsAssignDialogOpen(true);
  };

  const handleDeleteLawyer = (lawyer: Lawyer) => {
    if (window.confirm(`Are you sure you want to delete ${lawyer.firstName} ${lawyer.lastName}?`)) {
      deleteLawyerMutation.mutate(lawyer.id);
    }
  };

  if (lawyersLoading) {
    return (
      <div className="space-y-6">
        <div className="mb-6">
          <h1 className="text-3xl font-display font-semibold text-gray-900">Lawyer Management</h1>
          <p className="text-gray-600 mt-2">Manage lawyers and their assignments</p>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* PayPal-style Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-light text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage lawyers and their client assignments</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50">
                <UserCog className="h-6 w-6 mr-2 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                Settings
              </Button>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => setIsEditDialogOpen(true)}>
                <Plus className="h-6 w-6 mr-2 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                Add Lawyer
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Lawyers</p>
                    <p className="text-2xl font-semibold text-gray-900">{lawyers.length}</p>
                  </div>
                  <UserCog className="h-10 w-10 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Verified Lawyers</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {lawyers.filter((lawyer: Lawyer) => lawyer.isVerified).length}
                    </p>
                  </div>
                  <CheckCircle2 className="h-10 w-10 text-green-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Assignments</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {assignments.filter((assignment: Assignment) => assignment.status === 'accepted').length}
                    </p>
                  </div>
                  <Users className="h-10 w-10 text-purple-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Assignments</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {assignments.filter((assignment: Assignment) => assignment.status === 'pending').length}
                    </p>
                  </div>
                  <XCircle className="h-10 w-10 text-yellow-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-6 w-6" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                    <Input
                      placeholder="Search lawyers by name, email, or firm..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Select value={filterVerified} onValueChange={(value: any) => setFilterVerified(value)}>
                    <SelectTrigger className="w-[180px]">
                      <Filter className="h-6 w-6 mr-2 text-gray-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Lawyers</SelectItem>
                      <SelectItem value="verified">Verified Only</SelectItem>
                      <SelectItem value="unverified">Unverified Only</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={handleCreateLawyer} className="flex items-center gap-2">
                    <Plus className="h-6 w-6 text-white" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                    Add Lawyer
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lawyers List */}
          <div className="grid grid-cols-1 gap-4">
            {filteredLawyers.map((lawyer: Lawyer) => (
              <Card key={lawyer.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage 
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${lawyer.firstName}${lawyer.lastName}`} 
                        alt={`${lawyer.firstName} ${lawyer.lastName}`} 
                      />
                      <AvatarFallback>
                        {getInitials(lawyer.firstName, lawyer.lastName)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold">
                          {lawyer.firstName} {lawyer.lastName}
                        </h3>
                        {lawyer.isVerified ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            <CheckCircle2 className="h-5 w-5 mr-1 text-green-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                            <XCircle className="h-5 w-5 mr-1 text-red-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                            Unverified
                          </Badge>
                        )}
                      </div>
                      
                      <div className="space-y-2 text-gray-600">
                        <div className="flex items-center gap-2">
                          <Mail className="h-6 w-6 text-gray-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                          <span>{lawyer.email}</span>
                        </div>
                        
                        {lawyer.firm && (
                          <div className="flex items-center gap-2">
                            <Building2 className="h-6 w-6 text-gray-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                            <span>{lawyer.firm}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          <MapPin className="h-6 w-6 text-gray-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                          <span>{lawyer.state}</span>
                        </div>
                      </div>
                      
                      {lawyer.specializations && lawyer.specializations.length > 0 && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-500 mb-1">Specializations:</p>
                          <div className="flex flex-wrap gap-1">
                            {lawyer.specializations.slice(0, 3).map((spec, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {spec}
                              </Badge>
                            ))}
                            {lawyer.specializations.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{lawyer.specializations.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-3 text-sm text-gray-500">
                        <p>Active Cases: {getAssignmentCount(lawyer.id)}</p>
                        <p>Added: {new Date(lawyer.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEditLawyer(lawyer)}
                      className="flex items-center gap-2"
                    >
                      <Edit className="h-6 w-6 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                      Edit
                    </Button>
                    
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleAssignLawyer(lawyer)}
                      className="flex items-center gap-2"
                    >
                      <Users className="h-6 w-6 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                      Assign
                    </Button>
                    
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleDeleteLawyer(lawyer)}
                      className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <Trash2 className="h-6 w-6 text-red-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {filteredLawyers.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <UserCog className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 mb-4">
                  {searchTerm || filterVerified !== "all" 
                    ? "No lawyers found matching your search criteria."
                    : "No lawyers have been added to the system yet."
                  }
                </p>
                <Button onClick={handleCreateLawyer} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add First Lawyer
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Edit/Create Lawyer Dialog */}
          <LawyerDialog
            lawyer={selectedLawyer}
            isOpen={isEditDialogOpen}
            onClose={() => {
              setIsEditDialogOpen(false);
              setSelectedLawyer(null);
            }}
            onSave={(lawyerData: any) => {
              if (selectedLawyer) {
                updateLawyerMutation.mutate({ id: selectedLawyer.id, ...lawyerData });
              } else {
                createLawyerMutation.mutate(lawyerData);
              }
            }}
            specializations={specializations}
            states={states}
          />

          {/* Assign Lawyer Dialog */}
          <AssignLawyerDialog
            lawyer={selectedLawyer}
            users={users}
            isOpen={isAssignDialogOpen}
            onClose={() => {
              setIsAssignDialogOpen(false);
              setSelectedLawyer(null);
            }}
            onAssign={(userId: string, notes?: string) => {
              if (selectedLawyer) {
                assignLawyerMutation.mutate({ 
                  lawyerId: selectedLawyer.id, 
                  userId, 
                  notes 
                });
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

// Lawyer Dialog Component
interface LawyerDialogProps {
  lawyer: Lawyer | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (lawyerData: Omit<Lawyer, 'id' | 'createdAt' | 'updatedAt'>) => void;
  specializations: string[];
  states: string[];
}

function LawyerDialog({ lawyer, isOpen, onClose, onSave, specializations, states }: LawyerDialogProps) {
  const [formData, setFormData] = useState({
    firstName: lawyer?.firstName || '',
    lastName: lawyer?.lastName || '',
    email: lawyer?.email || '',
    firm: lawyer?.firm || '',
    state: lawyer?.state || '',
    specializations: lawyer?.specializations || [],
    isVerified: lawyer?.isVerified || false,
  });

  // Update form when lawyer changes
  useEffect(() => {
    if (lawyer) {
      setFormData({
        firstName: lawyer.firstName,
        lastName: lawyer.lastName,
        email: lawyer.email,
        firm: lawyer.firm || '',
        state: lawyer.state,
        specializations: lawyer.specializations || [],
        isVerified: lawyer.isVerified,
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        firm: '',
        state: '',
        specializations: [],
        isVerified: false,
      });
    }
  }, [lawyer]);

  const handleSubmit = (e: any) => {
    e.preventDefault();
    onSave(formData);
  };

  const toggleSpecialization = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations.includes(spec)
        ? prev.specializations.filter(s => s !== spec)
        : [...prev.specializations, spec]
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {lawyer ? 'Edit Lawyer' : 'Add New Lawyer'}
          </DialogTitle>
          <DialogDescription>
            {lawyer 
              ? 'Update lawyer information and verification status.'
              : 'Add a new lawyer to the system with their professional details.'
            }
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="firm">Law Firm (Optional)</Label>
            <Input
              id="firm"
              value={formData.firm}
              onChange={(e) => setFormData(prev => ({ ...prev, firm: e.target.value }))}
              placeholder="Enter law firm name"
            />
          </div>

          <div>
            <Label htmlFor="state">State</Label>
            <Select value={formData.state} onValueChange={(value) => setFormData(prev => ({ ...prev, state: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                {states.map((state) => (
                  <SelectItem key={state} value={state}>{state}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Specializations</Label>
            <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto">
              {specializations.map((spec) => (
                <div key={spec} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={spec}
                    checked={formData.specializations.includes(spec)}
                    onChange={() => toggleSpecialization(spec)}
                    className="rounded"
                  />
                  <Label htmlFor={spec} className="text-sm">{spec}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isVerified"
              checked={formData.isVerified}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isVerified: checked }))}
            />
            <Label htmlFor="isVerified">Verified Lawyer</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {lawyer ? 'Update Lawyer' : 'Add Lawyer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Assign Lawyer Dialog Component
interface AssignLawyerDialogProps {
  lawyer: Lawyer | null;
  users: User[];
  isOpen: boolean;
  onClose: () => void;
  onAssign: (userId: string, notes?: string) => void;
}

function AssignLawyerDialog({ lawyer, users, isOpen, onClose, onAssign }: AssignLawyerDialogProps) {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: any) => {
    e.preventDefault();
    console.log("Assignment form submit:", { selectedUserId, lawyerId: lawyer?.id, notes });
    if (selectedUserId) {
      onAssign(selectedUserId, notes || undefined);
      setSelectedUserId('');
      setNotes('');
    } else {
      console.error("No user selected for assignment");
    }
  };

  if (!lawyer) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Assign {lawyer.firstName} {lawyer.lastName} to Client
          </DialogTitle>
          <DialogDescription>
            Select a client to assign this lawyer to. The assignment will be pending until the lawyer accepts.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="user">Select Client</Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a client" />
              </SelectTrigger>
              <SelectContent>
                {users.length === 0 ? (
                  <div className="p-2 text-muted-foreground">No clients available</div>
                ) : (
                  users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName} (${user.email})`
                        : `${user.username} (${user.email})`
                      }
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="notes">Assignment Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this assignment..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedUserId}>
              Assign Lawyer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}