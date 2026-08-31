import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  GitBranch,
  Plus,
  Edit,
  Trash2,
  ArrowRight,
  AlertTriangle,
  Users,
  Building,
  Info,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertConditionalBequestSchema, type ConditionalBequest as SchemaConditionalBequest, type InsertConditionalBequest } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

interface ConditionalBequest {
  id: number;
  beneficiaryId?: number;
  assetDescription: string;
  condition: string;
  primaryAction: string;
  fallbackAction?: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  beneficiary?: {
    firstName: string;
    lastName: string;
  };
}

interface Beneficiary {
  id: number;
  firstName: string;
  lastName: string;
  relationship: string;
}

export default function ConditionalBequests() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBequest, setEditingBequest] = useState<ConditionalBequest | null>(null);
  
  // Form state
  const [beneficiaryId, setBeneficiaryId] = useState<string>("none");
  const [assetDescription, setAssetDescription] = useState("");
  const [condition, setCondition] = useState("");
  const [primaryAction, setPrimaryAction] = useState("");
  const [fallbackAction, setFallbackAction] = useState("");
  const [priority, setPriority] = useState(1);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: conditionalBequests = [], isLoading } = useQuery<ConditionalBequest[]>({
    queryKey: ['/api/conditional-bequests'],
  });

  const { data: beneficiaries = [] } = useQuery<Beneficiary[]>({
    queryKey: ['/api/beneficiaries'],
  });

  const createBequestMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = editingBequest ? `/api/conditional-bequests/${editingBequest.id}` : '/api/conditional-bequests';
      const method = editingBequest ? 'PUT' : 'POST';
      
      return await apiRequest(url, method, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/conditional-bequests'] });
      toast({
        title: "Success",
        description: editingBequest ? "Conditional bequest updated successfully!" : "Conditional bequest created successfully!",
      });
      resetForm();
      setIsDialogOpen(false);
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
        description: error.message || "Failed to save conditional bequest",
        variant: "destructive",
      });
    },
  });

  const deleteBequestMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/conditional-bequests/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/conditional-bequests'] });
      toast({
        title: "Success",
        description: "Conditional bequest deleted successfully",
      });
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
        description: error.message || "Failed to delete conditional bequest",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setBeneficiaryId("none");
    setAssetDescription("");
    setCondition("");
    setPrimaryAction("");
    setFallbackAction("");
    setPriority(1);
    setEditingBequest(null);
  };

  const handleEdit = (bequest: ConditionalBequest) => {
    setEditingBequest(bequest);
    setBeneficiaryId(bequest.beneficiaryId?.toString() || "none");
    setAssetDescription(bequest.assetDescription);
    setCondition(bequest.condition);
    setPrimaryAction(bequest.primaryAction);
    setFallbackAction(bequest.fallbackAction || "");
    setPriority(bequest.priority);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!assetDescription.trim() || !condition.trim() || !primaryAction.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const data = {
      beneficiaryId: beneficiaryId && beneficiaryId !== "none" ? parseInt(beneficiaryId) : null,
      assetDescription: assetDescription.trim(),
      condition: condition.trim(),
      primaryAction: primaryAction.trim(),
      fallbackAction: fallbackAction.trim() || null,
      priority,
    };

    createBequestMutation.mutate(data);
  };

  const conditionExamples = [
    "If beneficiary is alive at time of death",
    "If beneficiary has reached age 25",
    "If beneficiary has graduated from college",
    "If beneficiary is married",
    "If primary beneficiary predeceases me",
    "If property value exceeds $500,000",
    "If beneficiary has children",
    "If beneficiary is financially stable",
  ];

  const actionExamples = [
    "Transfer full ownership to beneficiary",
    "Distribute equally among remaining beneficiaries",
    "Place in trust until age 30",
    "Donate to specified charity",
    "Transfer to alternate beneficiary",
    "Sell and distribute proceeds",
    "Keep in family trust",
    "Transfer to spouse",
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-6">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">Conditional Bequests</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Set up "if-then" scenarios for flexible asset distribution based on specific conditions
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <Badge variant="secondary" className="flex items-center gap-1">
            <GitBranch className="h-3 w-3" />
            {conditionalBequests.length} Rules
          </Badge>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="w-full sm:w-auto" data-testid="button-add-bequest">
                <Plus className="h-4 w-4 mr-2" />
                Add Conditional Bequest
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle className="text-base sm:text-lg">
                  {editingBequest ? "Edit Conditional Bequest" : "Create Conditional Bequest"}
                </DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 flex-1 pr-2 pb-2">
                <div className="space-y-2">
                  <Label htmlFor="beneficiary">Beneficiary (Optional)</Label>
                  <Select value={beneficiaryId} onValueChange={setBeneficiaryId}>
                    <SelectTrigger data-testid="select-beneficiary">
                      <SelectValue placeholder="Select a beneficiary (leave blank for general rule)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">General Rule (No specific beneficiary)</SelectItem>
                      {beneficiaries.map((beneficiary) => (
                        <SelectItem key={beneficiary.id} value={beneficiary.id.toString()}>
                          {beneficiary.firstName} {beneficiary.lastName} ({beneficiary.relationship})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="asset">Asset/Property Description *</Label>
                  <Textarea
                    id="asset"
                    value={assetDescription}
                    onChange={(e) => setAssetDescription(e.target.value)}
                    placeholder="Describe the asset or property this rule applies to..."
                    rows={2}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="condition">Condition (IF) *</Label>
                  <Textarea
                    id="condition"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    placeholder="Describe the condition that must be met..."
                    rows={3}
                    required
                  />
                  <div className="text-xs text-muted-foreground">
                    <p className="font-medium mb-1">Examples:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {conditionExamples.slice(0, 4).map((example, index) => (
                        <button
                          key={index}
                          type="button"
                          className="text-left hover:text-primary cursor-pointer"
                          onClick={() => setCondition(example)}
                        >
                          • {example}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="primaryAction">Primary Action (THEN) *</Label>
                  <Textarea
                    id="primaryAction"
                    value={primaryAction}
                    onChange={(e) => setPrimaryAction(e.target.value)}
                    placeholder="What should happen if the condition is met..."
                    rows={3}
                    required
                  />
                  <div className="text-xs text-muted-foreground">
                    <p className="font-medium mb-1">Examples:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {actionExamples.slice(0, 4).map((example, index) => (
                        <button
                          key={index}
                          type="button"
                          className="text-left hover:text-primary cursor-pointer"
                          onClick={() => setPrimaryAction(example)}
                        >
                          • {example}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fallbackAction">Fallback Action (ELSE)</Label>
                  <Textarea
                    id="fallbackAction"
                    value={fallbackAction}
                    onChange={(e) => setFallbackAction(e.target.value)}
                    placeholder="What should happen if the condition is NOT met..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority Level</Label>
                  <Select value={priority.toString()} onValueChange={(value) => setPriority(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - Highest Priority</SelectItem>
                      <SelectItem value="2">2 - High Priority</SelectItem>
                      <SelectItem value="3">3 - Medium Priority</SelectItem>
                      <SelectItem value="4">4 - Low Priority</SelectItem>
                      <SelectItem value="5">5 - Lowest Priority</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Higher priority rules are evaluated first when conflicts arise
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-4 flex-shrink-0 sticky bottom-0 bg-background pb-2">
                  <Button 
                    type="submit" 
                    disabled={createBequestMutation.isPending}
                    className="w-full sm:flex-1"
                    data-testid="button-submit-bequest"
                  >
                    {createBequestMutation.isPending ? "Saving..." : editingBequest ? "Update Bequest" : "Create Bequest"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                    className="w-full sm:flex-1"
                    data-testid="button-cancel-bequest"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Conditional Bequests</strong> allow you to create flexible inheritance rules that adapt to different circumstances. 
          These "if-then" scenarios ensure your assets are distributed according to your wishes, even when situations change.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">Your Conditional Bequests</CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          {isLoading ? (
            <div className="text-center py-8">Loading conditional bequests...</div>
          ) : conditionalBequests.length === 0 ? (
            <div className="text-center py-8 sm:py-12 px-4 text-muted-foreground">
              <GitBranch className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 opacity-50" />
              <p className="text-sm sm:text-base">No conditional bequests set up yet.</p>
              <p className="text-xs sm:text-sm">Create your first "if-then" scenario to make your estate planning more flexible.</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {conditionalBequests
                .sort((a, b) => a.priority - b.priority)
                .map((bequest) => (
                  <Card key={bequest.id} className="relative">
                    <CardContent className="p-3 sm:p-4">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="flex-1 space-y-2 sm:space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="text-xs">Priority {bequest.priority}</Badge>
                            {bequest.beneficiary && (
                              <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                                <Users className="h-3 w-3" />
                                <span className="hidden sm:inline">{bequest.beneficiary.firstName} {bequest.beneficiary.lastName}</span>
                                <span className="sm:hidden">{bequest.beneficiary.firstName.charAt(0)}. {bequest.beneficiary.lastName}</span>
                              </Badge>
                            )}
                            <Badge variant={bequest.isActive ? "default" : "secondary"} className="text-xs">
                              {bequest.isActive ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Inactive
                                </>
                              )}
                            </Badge>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-start gap-2">
                              <Building className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs sm:text-sm font-medium">Asset:</p>
                                <p className="text-xs sm:text-sm text-muted-foreground break-words">{bequest.assetDescription}</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1">
                                    <span className="text-xs font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded">IF</span>
                                  </div>
                                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                                  <div className="flex items-center gap-1">
                                    <span className="text-xs font-medium bg-green-100 text-green-800 px-2 py-1 rounded">THEN</span>
                                  </div>
                                </div>
                                <div className="p-2 sm:p-3 bg-muted rounded-lg space-y-2">
                                  <p className="text-xs sm:text-sm break-words">
                                    <span className="font-medium">IF:</span> {bequest.condition}
                                  </p>
                                  <p className="text-xs sm:text-sm break-words">
                                    <span className="font-medium">THEN:</span> {bequest.primaryAction}
                                  </p>
                                </div>
                              </div>

                              {bequest.fallbackAction && (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium bg-orange-100 text-orange-800 px-2 py-1 rounded">ELSE</span>
                                  </div>
                                  <div className="p-2 sm:p-3 bg-muted rounded-lg">
                                    <p className="text-xs sm:text-sm break-words">
                                      <span className="font-medium">ELSE:</span> {bequest.fallbackAction}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 sm:ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(bequest)}
                            data-testid={`button-edit-${bequest.id}`}
                          >
                            <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteBequestMutation.mutate(bequest.id)}
                            disabled={deleteBequestMutation.isPending}
                            data-testid={`button-delete-${bequest.id}`}
                          >
                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">How Conditional Bequests Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div className="p-3 sm:p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs sm:text-sm font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded">IF</span>
                <h3 className="text-sm sm:text-base font-medium">Condition</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Define the specific circumstances or criteria that must be met
              </p>
            </div>
            
            <div className="p-3 sm:p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs sm:text-sm font-medium bg-green-100 text-green-800 px-2 py-1 rounded">THEN</span>
                <h3 className="text-sm sm:text-base font-medium">Primary Action</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Specify what happens to the asset when the condition is met
              </p>
            </div>
            
            <div className="p-3 sm:p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs sm:text-sm font-medium bg-orange-100 text-orange-800 px-2 py-1 rounded">ELSE</span>
                <h3 className="text-sm sm:text-base font-medium">Fallback Action</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Define what happens if the condition is not met (optional)
              </p>
            </div>
          </div>

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Legal Note:</strong> Conditional bequests should be reviewed by a qualified estate planning attorney 
              to ensure they are legally enforceable and properly documented in your will.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}