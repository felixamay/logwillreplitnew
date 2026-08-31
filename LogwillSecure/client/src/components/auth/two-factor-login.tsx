import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, ArrowLeft, Key } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface TwoFactorLoginProps {
  username: string;
  onBack: () => void;
}

export default function TwoFactorLogin({ username, onBack }: TwoFactorLoginProps) {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    token: ""
  });

  const verify2FAMutation = useMutation({
    mutationFn: async (token: string) => {
      const response = await apiRequest('/api/verify-2fa-login', 'POST', {
        username,
        token
      });
      return response.json();
    },
    onSuccess: (user) => {
      toast({
        title: "Login successful",
        description: "Welcome back to Logwill!",
      });
      queryClient.setQueryData(["/api/auth/user"], user);
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Verification failed",
        description: error.message || "Invalid authentication code. Please try again.",
        variant: "destructive",
      });
      setFormData({ token: "" });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.token.trim()) {
      toast({
        title: "Invalid code",
        description: "Please enter your 6-digit authentication code.",
        variant: "destructive",
      });
      return;
    }
    verify2FAMutation.mutate(formData.token.trim());
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1 text-center">
        <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
          <Shield className="w-6 h-6 text-blue-600" />
        </div>
        <CardTitle>Two-Factor Authentication</CardTitle>
        <CardDescription>
          Enter the 6-digit code from your authenticator app
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <Key className="h-4 w-4" />
          <AlertDescription>
            Open your authenticator app (Google Authenticator, Authy, etc.) and enter the 6-digit code for Logwill.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="token" className="text-center block">
              Authentication Code
            </Label>
            <Input
              id="token"
              type="text"
              placeholder="000000"
              value={formData.token}
              onChange={(e) => {
                // Only allow numbers and limit to 6 digits
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                setFormData(prev => ({ ...prev, token: value }));
              }}
              className="text-center text-2xl tracking-wider font-mono"
              maxLength={6}
              autoComplete="one-time-code"
              autoFocus
              data-testid="input-2fa-token"
            />
            <p className="text-xs text-gray-500 text-center">
              Logged in as: <strong>{username}</strong>
            </p>
          </div>

          <div className="space-y-3">
            <Button
              type="submit"
              className="w-full"
              disabled={verify2FAMutation.isPending || formData.token.length !== 6}
              data-testid="button-verify-2fa"
            >
              {verify2FAMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                "Verify & Sign In"
              )}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={onBack}
              disabled={verify2FAMutation.isPending}
              data-testid="button-back-to-login"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Login
            </Button>
          </div>
        </form>

        <div className="text-center text-sm text-gray-500">
          <p>
            Don't have access to your authenticator app?{' '}
            <a href="/support" className="text-blue-600 hover:underline">
              Contact Support
            </a>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}