import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Shield, Key, Smartphone, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";

export default function TwoFactorSetupRequired() {
  const [verificationCode, setVerificationCode] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [secret, setSecret] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: mfaSettings } = useQuery<any>({
    queryKey: ["/api/auth/mfa-settings"],
  });

  // Redirect if 2FA is already enabled
  useEffect(() => {
    if ((mfaSettings as any)?.isTwoFactorEnabled) {
      setLocation("/dashboard");
    }
  }, [mfaSettings, setLocation]);

  const enableTwoFactorMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("/api/auth/enable-2fa", "POST");
      return await response.json();
    },
    onSuccess: (data) => {
      setSecret(data.secret);
      setQrCodeUrl(data.qrcodeDataUrl);
      toast({
        title: "Two-Factor Authentication Setup",
        description: "Scan the QR code with your authenticator app and enter the verification code.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to enable 2FA",
        variant: "destructive",
      });
    },
  });

  const verifyTwoFactorMutation = useMutation({
    mutationFn: async (token: string) => {
      const response = await apiRequest("/api/auth/verify-2fa", "POST", { token });
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.valid) {
        toast({
          title: "Success",
          description: "Two-factor authentication has been enabled successfully!",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/auth/mfa-settings"] });
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
        setLocation("/dashboard");
      } else {
        toast({
          title: "Invalid Code",
          description: "Please check your authenticator app and try again.",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to verify 2FA token",
        variant: "destructive",
      });
    },
  });

  const handleEnable2FA = () => {
    enableTwoFactorMutation.mutate();
  };

  const handleVerify = () => {
    if (verificationCode.length === 6) {
      verifyTwoFactorMutation.mutate(verificationCode);
    }
  };

  // Auto-start 2FA setup when component mounts
  useEffect(() => {
    if (!qrCodeUrl && !secret && !enableTwoFactorMutation.isPending) {
      handleEnable2FA();
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl">Two-Factor Authentication Required</CardTitle>
          <CardDescription>
            Protect your estate planning data with an extra layer of security
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Two-factor authentication is mandatory for all users. You must set it up before accessing your account.
            </AlertDescription>
          </Alert>

          {!qrCodeUrl ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <Smartphone className="w-6 h-6 text-blue-600" />
                <div>
                  <h3 className="font-medium">Enhanced Security</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Use an authenticator app like Google Authenticator or Authy
                  </p>
                </div>
              </div>
              
              {enableTwoFactorMutation.isPending && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="text-sm text-gray-600 mt-2">Setting up 2FA...</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <Alert>
                <Key className="h-4 w-4" />
                <AlertDescription>
                  Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                </AlertDescription>
              </Alert>

              {qrCodeUrl && (
                <div className="flex justify-center">
                  <div className="p-4 bg-white rounded-lg border">
                    <img 
                      src={qrCodeUrl} 
                      alt="2FA QR Code" 
                      className="w-48 h-48"
                    />
                  </div>
                </div>
              )}

              {secret && (
                <div className="space-y-2">
                  <Label>Manual Entry Key (if you can't scan QR code)</Label>
                  <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg font-mono text-sm break-all">
                    {secret}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="verification-code">
                  Enter the 6-digit code from your authenticator app
                </Label>
                <Input
                  id="verification-code"
                  type="text"
                  placeholder="000000"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center text-lg tracking-wider"
                  data-testid="input-2fa-code"
                />
              </div>

              <Button
                onClick={handleVerify}
                disabled={verificationCode.length !== 6 || verifyTwoFactorMutation.isPending}
                className="w-full"
                data-testid="button-verify-2fa"
              >
                {verifyTwoFactorMutation.isPending ? "Verifying..." : "Verify & Continue"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
