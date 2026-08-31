import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Fingerprint, 
  Eye, 
  CheckCircle, 
  AlertTriangle, 
  Shield,
  Smartphone,
  Camera,
  Play,
  Square,
  Mic
} from "lucide-react";

export default function BiometricSetup() {
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [biometricData, setBiometricData] = useState<{ [key: string]: string }>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: mfaSettings, isLoading } = useQuery<any>({
    queryKey: ["/api/auth/mfa-settings"],
  });

  const enableBiometricMutation = useMutation({
    mutationFn: async ({ biometricType, data }: { biometricType: string; data: string }) => {
      const response = await apiRequest("/api/auth/enable-biometric", "POST", { 
        biometricType, 
        biometricData: data 
      });
      return response;
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Biometric Authentication Enabled",
        description: `${variables.biometricType} authentication has been set up successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/mfa-settings"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to enable biometric authentication",
        variant: "destructive",
      });
    },
  });



  const simulateFaceCapture = async () => {
    setIsRecording("face");
    // For demonstration, we need proper image data format or redirect to real face capture
    return new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        setIsRecording(null);
        // Instead of mock data, we should require actual camera access
        reject(new Error("Please use the dedicated Face Recognition setup page for proper face capture"));
      }, 2000);
    });
  };

  const simulateFingerprintCapture = async () => {
    setIsRecording("fingerprint");
    // Simulate fingerprint capture
    return new Promise<string>((resolve) => {
      setTimeout(() => {
        setIsRecording(null);
        const mockFingerprintData = `fingerprint_sample_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        resolve(mockFingerprintData);
      }, 1500);
    });
  };

  const handleEnableBiometric = async (biometricType: string) => {
    try {
      let data: string;

      switch (biometricType) {
        case "face":
          data = await simulateFaceCapture();
          break;
        case "fingerprint":
          data = await simulateFingerprintCapture();
          break;
        default:
          throw new Error("Invalid biometric type");
      }

      enableBiometricMutation.mutate({ biometricType, data });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to capture biometric data",
        variant: "destructive",
      });
    }
  };

  const biometricMethods = [
    {
      id: "face",
      name: "Face Recognition",
      description: "Authenticate using facial recognition",
      icon: Eye,
      enabled: mfaSettings?.isFaceRecognitionEnabled,
      color: "bg-green-500",
      instructions: "Look directly at the camera"
    },
    {
      id: "fingerprint",
      name: "Fingerprint",
      description: "Authenticate using your fingerprint",
      icon: Fingerprint,
      enabled: mfaSettings?.isFingerprintEnabled,
      color: "bg-purple-500",
      instructions: "Place your finger on the sensor"
    }
  ];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Biometric Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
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
          Biometric Authentication
        </CardTitle>
        <CardDescription>
          Set up advanced biometric security for your estate planning account
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Biometric authentication provides the highest level of security for your sensitive estate planning data.
          </AlertDescription>
        </Alert>

        <div className="grid gap-4">
          {biometricMethods.map((method) => {
            const IconComponent = method.icon;
            const isCurrentlyRecording = isRecording === method.id;
            
            return (
              <div key={method.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${method.color} text-white`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium">{method.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {method.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {method.enabled ? (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Enabled
                      </Badge>
                    ) : (
                      <Badge variant="outline">Not Set</Badge>
                    )}
                  </div>
                </div>

                {!method.enabled && (
                  <div className="space-y-3">
                    <div className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      {method.instructions}
                    </div>
                    
                    <Button
                      onClick={() => handleEnableBiometric(method.id)}
                      disabled={enableBiometricMutation.isPending || isCurrentlyRecording}
                      variant="outline"
                      className="w-full"
                      size="sm"
                    >
                      {isCurrentlyRecording ? (
                        <>
                          <div className="animate-pulse w-2 h-2 bg-red-500 rounded-full mr-2" />
                          Recording...
                        </>
                      ) : (
                        <>
                          {method.id === "voice" && <Mic className="w-4 h-4 mr-2" />}
                          {method.id === "face" && <Camera className="w-4 h-4 mr-2" />}
                          {method.id === "fingerprint" && <Smartphone className="w-4 h-4 mr-2" />}
                          Set up {method.name}
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {mfaSettings?.isVoiceBiometricEnabled || 
         mfaSettings?.isFaceRecognitionEnabled || 
         mfaSettings?.isFingerprintEnabled ? (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Your biometric authentication methods are active and protecting your account.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              No biometric methods are currently enabled. We recommend setting up at least one biometric authentication method for enhanced security.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}