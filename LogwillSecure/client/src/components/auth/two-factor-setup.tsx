import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Shield, Key, Smartphone, CheckCircle, AlertTriangle } from "lucide-react";

export default function TwoFactorSetup() {
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [secret, setSecret] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: mfaSettings, isLoading } = useQuery<any>({
    queryKey: ["/api/auth/mfa-settings"],
  });

  const enableTwoFactorMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("/api/auth/enable-2fa", "POST");
      return await response.json();
    },
    onSuccess: (data) => {
      setSecret(data.secret);
      setQrCodeUrl(data.qrcodeDataUrl);
      setIsVerifying(true);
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
        setIsVerifying(false);
        setQrCodeUrl("");
        setSecret("");
        setVerificationCode("");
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

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Two-Factor Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Two-Factor Authentication
        </CardTitle>
        <CardDescription>
          Add an extra layer of security to your account with 2FA
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {(mfaSettings as any)?.isTwoFactorEnabled ? (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Two-factor authentication is enabled and protecting your account.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            {!isVerifying ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <Smartphone className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="font-medium">Enhanced Security</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Protect your estate planning data with an authenticator app
                    </p>
                  </div>
                </div>
                
                <Button 
                  onClick={handleEnable2FA}
                  disabled={enableTwoFactorMutation.isPending}
                  className="w-full"
                >
                  {enableTwoFactorMutation.isPending ? "Setting up..." : "Enable Two-Factor Authentication"}
                </Button>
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
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsVerifying(false);
                      setQrCodeUrl("");
                      setSecret("");
                      setVerificationCode("");
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleVerify}
                    disabled={verificationCode.length !== 6 || verifyTwoFactorMutation.isPending}
                    className="flex-1"
                  >
                    {verifyTwoFactorMutation.isPending ? "Verifying..." : "Verify & Enable"}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}