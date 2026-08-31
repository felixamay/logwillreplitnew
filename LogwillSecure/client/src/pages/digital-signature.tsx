import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FileSignature, RefreshCw, CheckCircle, AlertTriangle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import SignatureCanvas from "@/components/signature-canvas";
import { Link } from "wouter";
import type { WillInstructions } from "@shared/schema";

export default function DigitalSignature() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [signatureData, setSignatureData] = useState<string>("");
  const [signatureCanvasRef, setSignatureCanvasRef] = useState<any>(null);

  const { data: willInstructions, isLoading } = useQuery<WillInstructions>({
    queryKey: ["/api/will-instructions"],
  });

  const signMutation = useMutation({
    mutationFn: async (signature: string) => {
      await apiRequest("/api/will-instructions/sign", "POST", { signatureData: signature });
    },
    onSuccess: () => {
      toast({
        title: "Will signed successfully",
        description: "Your will has been digitally signed and timestamped.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/will-instructions"] });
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
        description: error.message || "Failed to sign will",
        variant: "destructive",
      });
    },
  });

  const handleSignatureChange = (signature: string) => {
    setSignatureData(signature);
  };

  const handleClearSignature = () => {
    if (signatureCanvasRef) {
      signatureCanvasRef.clear();
    }
    setSignatureData("");
  };

  const handleSignDocument = () => {
    if (!signatureData) {
      toast({
        title: "Signature required",
        description: "Please provide your signature before signing the document.",
        variant: "destructive",
      });
      return;
    }

    if (confirm("Are you sure you want to sign this will? This action cannot be undone.")) {
      signMutation.mutate(signatureData);
    }
  };

  const hasWillContent = willInstructions && willInstructions.content;
  const isAlreadySigned = willInstructions?.isSigned;

  if (isLoading) {
    return <div>Loading signature page...</div>;
  }

  if (!hasWillContent) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Digital Signature</h1>
          <p className="text-gray-600">Sign your will instructions with a digital signature</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <AlertTriangle className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Will Instructions Found</h3>
              <p className="text-gray-600 mb-4">
                You need to create your will instructions before you can sign them.
              </p>
              <Link href="/will-instructions">
                <Button>
                  <FileSignature className="h-4 w-4 mr-2" />
                  Create Will Instructions
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAlreadySigned) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Digital Signature</h1>
          <p className="text-gray-600">Your will has been digitally signed</p>
        </div>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-green-900 mb-2">Will Successfully Signed</h3>
              <p className="text-green-700 mb-4">
                Your will was signed on {new Date(willInstructions.signedAt!).toLocaleString()}
              </p>
              <div className="flex justify-center space-x-4">
                <Link href="/will-instructions">
                  <Button variant="outline">
                    View Will Instructions
                  </Button>
                </Link>
                <Link href="/">
                  <Button>
                    Return to Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Display existing signature */}
        {willInstructions.signatureData && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Digital Signature</CardTitle>
              <CardDescription>Your signature as captured when the will was signed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg p-4 bg-white">
                <img 
                  src={willInstructions.signatureData} 
                  alt="Digital Signature" 
                  className="max-w-full h-auto"
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Digital Signature</h1>
        <p className="text-gray-600">Sign your will instructions with a legally binding digital signature</p>
      </div>

      {/* Will Preview */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Will Instructions to be Signed</CardTitle>
          <CardDescription>Review your will instructions before signing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-y-auto bg-gray-50 p-4 rounded-lg border">
            <div className="whitespace-pre-wrap text-sm">
              {willInstructions.content}
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-600">
            Last updated: {new Date(willInstructions.lastUpdated!).toLocaleString()}
          </div>
        </CardContent>
      </Card>

      {/* Signature Section */}
      <Card>
        <CardHeader>
          <CardTitle>Digital Signature</CardTitle>
          <CardDescription>
            Draw your signature in the box below. This will create a legally binding digital signature.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Signature Canvas */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Sign Here</h4>
              <SignatureCanvas
                onSignatureChange={handleSignatureChange}
                onCanvasReady={setSignatureCanvasRef}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={handleClearSignature}
                disabled={!signatureData}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Clear Signature
              </Button>

              <Button
                onClick={handleSignDocument}
                disabled={!signatureData || signMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                <FileSignature className="h-4 w-4 mr-2" />
                {signMutation.isPending ? "Signing..." : "Sign Will"}
              </Button>
            </div>

            {/* Legal Notice */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Legal Notice</h4>
                <div className="text-sm text-blue-800 space-y-2">
                  <p>
                    By signing this document digitally, you acknowledge that:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>This signature has the same legal effect as a handwritten signature</li>
                    <li>You have reviewed and agree to the will instructions above</li>
                    <li>The signature will be timestamped and cannot be modified</li>
                    <li>You should consult with a qualified attorney to ensure legal compliance</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
