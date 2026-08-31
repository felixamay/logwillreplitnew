import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertWillInstructionsSchema, type InsertWillInstructions } from "@shared/schema";
import { Save, FileText, CheckCircle, AlertTriangle, FileSignature, Lock, CreditCard, Download } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Link, useLocation } from "wouter";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function WillInstructions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasSubscription, setHasSubscription] = useState(true);
  const [, setLocationPath] = useLocation();

  const { data: willInstructions, isLoading, error } = useQuery<any>({
    queryKey: ["/api/will-instructions"],
  });

  const form = useForm<InsertWillInstructions>({
    resolver: zodResolver(insertWillInstructionsSchema),
    defaultValues: {
      content: "",
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: InsertWillInstructions) => {
      await apiRequest("/api/will-instructions", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Will instructions saved",
        description: "Your will instructions have been successfully saved.",
      });
      setIsEditing(false);
      setLastSaved(new Date());
      queryClient.invalidateQueries({ queryKey: ["/api/will-instructions"] });
    },
    onError: (error: any) => {
      const errorMessage = error.message || "";
      const isSubscriptionError = errorMessage.includes("402:") || 
                                   errorMessage.includes("subscription") ||
                                   errorMessage.toLowerCase().includes("subscription required");
      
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
      
      if (isSubscriptionError) {
        setHasSubscription(false);
        toast({
          title: "Subscription Required",
          description: "Please subscribe to a plan to create will instructions.",
          variant: "destructive",
        });
        return;
      }
      
      toast({
        title: "Error",
        description: errorMessage || "Failed to save will instructions",
        variant: "destructive",
      });
    },
  });

  // Check for subscription requirement error on initial load
  useEffect(() => {
    if (error) {
      const errorMessage = (error as any)?.message || "";
      const isSubscriptionError = errorMessage.includes("402:") || 
                                   errorMessage.includes("subscription") ||
                                   errorMessage.toLowerCase().includes("subscription required");
      
      if (isSubscriptionError) {
        setHasSubscription(false);
      }
    }
  }, [error]);

  // Load existing content when data is available
  useEffect(() => {
    if (willInstructions) {
      form.reset({
        content: willInstructions.content || "",
      });
      if (willInstructions.lastUpdated) {
        setLastSaved(new Date(willInstructions.lastUpdated));
      }
    }
  }, [willInstructions, form]);

  const onSubmit = (data: InsertWillInstructions) => {
    saveMutation.mutate(data);
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (willInstructions) {
      form.reset({
        content: willInstructions.content || "",
      });
    }
    setIsEditing(false);
  };

  const contentLength = form.watch("content")?.length || 0;
  const hasContent = willInstructions && willInstructions.content;
  const isSigned = willInstructions?.isSigned;

  if (isLoading) {
    return <div>Loading will instructions...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Will Instructions</h1>
          <p className="text-sm sm:text-base text-gray-600">Create and manage your will instructions and final wishes</p>
        </div>
        <Button
          variant="outline"
          onClick={() => window.open('/api/download/will-pdf', '_blank')}
          className="flex items-center gap-2"
          data-testid="button-download-will-pdf"
        >
          <Download className="h-4 w-4" />
          Download Will PDF
        </Button>
      </div>

      {/* Subscription Required Banner */}
      {!hasSubscription && (
        <Alert className="mb-6 border-yellow-300 bg-yellow-50" data-testid="alert-subscription-required">
          <Lock className="h-5 w-5 text-yellow-600" />
          <AlertTitle className="text-yellow-900 font-semibold">Subscription Required</AlertTitle>
          <AlertDescription className="text-yellow-800">
            <div className="mt-2">
              <p className="mb-3">
                To create and manage your will instructions, you need an active subscription plan. 
                Choose a plan that fits your estate planning needs.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button 
                  onClick={() => setLocationPath('/subscription')}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white"
                  data-testid="button-view-plans"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  View Plans & Subscribe
                </Button>
                <Link href="/subscription">
                  <Button variant="outline" className="border-yellow-600 text-yellow-700 hover:bg-yellow-100" data-testid="link-pricing">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
              </div>
              <div className="ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Status</p>
                <p className="text-lg sm:text-xl font-semibold text-gray-900">
                  {!hasContent ? "Not Started" : isSigned ? "Signed" : "Draft"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className={`h-6 w-6 sm:h-8 sm:w-8 ${lastSaved ? "text-green-600" : "text-gray-400"}`} />
              </div>
              <div className="ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Last Saved</p>
                <p className="text-lg sm:text-xl font-semibold text-gray-900">
                  {lastSaved ? lastSaved.toLocaleDateString() : "Never"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileSignature className={`h-6 w-6 sm:h-8 sm:w-8 ${isSigned ? "text-green-600" : "text-gray-400"}`} />
              </div>
              <div className="ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Digital Signature</p>
                <p className="text-lg sm:text-xl font-semibold text-gray-900">
                  {isSigned ? "Signed" : "Not Signed"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Signature Warning */}
      {isSigned && (
        <Card className="mb-6 bg-amber-50 border-amber-200">
          <CardContent className="pt-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-amber-600 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-amber-900">Document Signed</h4>
                <p className="text-sm text-amber-700">
                  This will has been digitally signed. Making changes will require a new signature.
                  Signed on: {willInstructions?.signedAt ? new Date(willInstructions.signedAt).toLocaleDateString() : "Unknown"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Will Instructions</CardTitle>
              <CardDescription>
                Write your final wishes, instructions for asset distribution, and any special requests
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              {!isEditing ? (
                <>
                  <Button 
                    variant="outline" 
                    onClick={handleEdit} 
                    className="w-full sm:w-auto"
                    disabled={!hasSubscription}
                    data-testid="button-edit-instructions"
                  >
                    {hasSubscription ? "Edit Instructions" : <><Lock className="h-4 w-4 mr-2" /> Subscribe to Edit</>}
                  </Button>
                  {hasContent && !isSigned && hasSubscription && (
                    <Link href="/digital-signature">
                      <Button className="w-full sm:w-auto" data-testid="button-sign-will">
                        <FileSignature className="h-4 w-4 mr-2" />
                        Sign Will
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={handleCancel} className="w-full sm:w-auto" data-testid="button-cancel">
                    Cancel
                  </Button>
                  <Button onClick={form.handleSubmit(onSubmit)} disabled={saveMutation.isPending} className="w-full sm:w-auto" data-testid="button-save">
                    <Save className="h-4 w-4 mr-2" />
                    {saveMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <Label htmlFor="content">Will Instructions</Label>
              <Textarea
                id="content"
                {...form.register("content")}
                disabled={!isEditing}
                placeholder={isEditing ? "Enter your will instructions here. Include details about asset distribution, guardianship arrangements, funeral preferences, and any special wishes or instructions..." : "No instructions have been written yet."}
                rows={20}
                className="mt-2 resize-none"
              />
              <div className="flex justify-between items-center mt-2">
                <div className="text-sm text-gray-500">
                  {contentLength} characters
                </div>
                {form.formState.errors.content && (
                  <p className="text-sm text-red-600">
                    {form.formState.errors.content.message}
                  </p>
                )}
              </div>
            </div>
          </form>

          {/* Guidelines */}
          {isEditing && (
            <Card className="mt-6 bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-lg">Writing Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-blue-900">
                  <p><strong>What to include:</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>How you want your assets distributed among beneficiaries</li>
                    <li>Specific bequests of personal items or amounts</li>
                    <li>Guardianship arrangements for minor children</li>
                    <li>Funeral or burial preferences</li>
                    <li>Special instructions or wishes</li>
                    <li>Charitable donations or gifts</li>
                  </ul>
                  <p className="mt-3"><strong>Legal Note:</strong> While this tool helps you organize your wishes, consult with a qualified attorney to ensure your will meets legal requirements in your jurisdiction.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Preview Mode */}
      {!isEditing && hasContent && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Document Preview</CardTitle>
            <CardDescription>Preview of your will instructions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none">
              <div className="whitespace-pre-wrap bg-gray-50 p-6 rounded-lg border">
                {willInstructions?.content}
              </div>
            </div>
            {willInstructions?.signedAt && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Digitally signed on {new Date(willInstructions.signedAt).toLocaleString()}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
