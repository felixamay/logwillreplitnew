import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Shield,
  Camera,
  Fingerprint,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Settings,
  History,
  X
} from "lucide-react";

interface BiometricStatus {
  face: { enabled: boolean; setupDate?: string };
  fingerprint: { enabled: boolean; setupDate?: string };
}

export default function BiometricSecurity() {
  const [isCapturingFace, setIsCapturingFace] = useState(false);
  const [isCapturingFingerprint, setIsCapturingFingerprint] = useState(false);
  const [captureProgress, setCaptureProgress] = useState(0);
  const [faceImageData, setFaceImageData] = useState<string | null>(null);
  const [fingerprintData, setFingerprintData] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch biometric status
  const { data: mfaSettings, isLoading } = useQuery<any>({
    queryKey: ['/api/auth/mfa-settings'],
  });

  const { data: securityAlerts = [] } = useQuery<any>({
    queryKey: ['/api/auth/security-alerts'],
  });

  // Convert mfaSettings to biometricStatus format
  const biometricStatus: BiometricStatus | null = mfaSettings ? {
    face: { 
      enabled: mfaSettings.isFaceRecognitionEnabled || false, 
      setupDate: mfaSettings.lastMfaUpdate || undefined 
    },
    fingerprint: { 
      enabled: mfaSettings.isFingerprintEnabled || false, 
      setupDate: mfaSettings.lastMfaUpdate || undefined 
    }
  } : null;

  // Setup mutations

  const setupFaceMutation = useMutation({
    mutationFn: async (faceData: string) => {
      await apiRequest('POST', '/api/face-auth/setup', { faceData });
    },
    onSuccess: () => {
      toast({
        title: "Face Recognition Enabled",
        description: "Your facial biometric has been successfully registered.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/mfa-settings'] });
    },
    onError: (error) => {
      toast({
        title: "Setup Failed",
        description: "Failed to setup face recognition. Please try again.",
        variant: "destructive",
      });
    },
  });

  const setupFingerprintMutation = useMutation({
    mutationFn: async (fingerprintData: string) => {
      await apiRequest('POST', '/api/fingerprint-auth/setup', { fingerprintData });
    },
    onSuccess: () => {
      toast({
        title: "Fingerprint Authentication Enabled",
        description: "Your fingerprint has been successfully registered.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/mfa-settings'] });
    },
    onError: (error) => {
      toast({
        title: "Setup Failed",
        description: "Failed to setup fingerprint authentication. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Disable mutations
  const disableFaceMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', '/api/face-auth/disable');
    },
    onSuccess: () => {
      toast({
        title: "Face Recognition Disabled",
        description: "Face recognition has been disabled for your account.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/mfa-settings'] });
    },
    onError: (error) => {
      toast({
        title: "Disable Failed",
        description: "Failed to disable face recognition. Please try again.",
        variant: "destructive",
      });
    },
  });

  const disableFingerprintMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', '/api/fingerprint-auth/disable');
    },
    onSuccess: () => {
      toast({
        title: "Fingerprint Authentication Disabled",
        description: "Fingerprint authentication has been disabled for your account.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/mfa-settings'] });
    },
    onError: (error) => {
      toast({
        title: "Disable Failed",
        description: "Failed to disable fingerprint authentication. Please try again.",
        variant: "destructive",
      });
    },
  });





  // Face capture functions
  const startFaceCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCapturingFace(true);
        
        // Auto-capture after 3 seconds
        setTimeout(() => {
          captureFaceImage();
        }, 3000);
      }
    } catch (error) {
      toast({
        title: "Camera Access Denied",
        description: "Please allow camera access to setup face recognition.",
        variant: "destructive",
      });
    }
  };

  const captureFaceImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);
        
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setFaceImageData(imageData);
        setIsCapturingFace(false);
        
        // Stop video stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      }
    }
  };

  const submitFaceSetup = async () => {
    if (faceImageData) {
      setupFaceMutation.mutate(faceImageData);
      setFaceImageData(null);
    }
  };

  // Fingerprint simulation (in production, use WebAuthn API)
  const startFingerprintCapture = () => {
    setIsCapturingFingerprint(true);
    setCaptureProgress(0);
    
    // Simulate fingerprint capture progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setCaptureProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        // Generate simulated fingerprint data
        const fingerprintHash = btoa(Math.random().toString(36).substring(2, 15));
        setFingerprintData(fingerprintHash);
        setIsCapturingFingerprint(false);
        setCaptureProgress(0);
      }
    }, 100);
  };

  const submitFingerprintSetup = async () => {
    if (fingerprintData) {
      setupFingerprintMutation.mutate(fingerprintData);
      setFingerprintData(null);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading biometric security settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Biometric Security</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Secure your estate with advanced biometric authentication
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          <Shield className="h-4 w-4 mr-1" />
          Enterprise Security
        </Badge>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Biometric authentication adds an extra layer of security to your estate planning documents. 
          Your biometric data is encrypted and stored securely.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="face" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="face">
            <Camera className="h-4 w-4 mr-2" />
            Face Recognition
          </TabsTrigger>
          <TabsTrigger value="fingerprint">
            <Fingerprint className="h-4 w-4 mr-2" />
            Fingerprint
          </TabsTrigger>
        </TabsList>



        <TabsContent value="face" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Camera className="h-5 w-5 mr-2" />
                Face Recognition Setup
                {biometricStatus?.face.enabled && (
                  <CheckCircle className="h-5 w-5 ml-2 text-green-600" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {biometricStatus?.face.enabled ? (
                <div className="text-center space-y-4">
                  <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-green-600">Face Recognition Enabled</h3>
                  <p className="text-gray-600">
                    Setup completed on {new Date(biometricStatus.face.setupDate!).toLocaleDateString()}
                  </p>
                  <Button
                    onClick={() => disableFaceMutation.mutate()}
                    disabled={disableFaceMutation.isPending}
                    variant="destructive"
                  >
                    {disableFaceMutation.isPending ? "Disabling..." : "Disable Face Recognition"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Position your face in the camera frame. The system will automatically capture 
                    your facial biometric data for secure authentication.
                  </p>
                  
                  <div className="relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full max-w-md mx-auto rounded-lg border"
                      style={{ display: isCapturingFace ? 'block' : 'none' }}
                    />
                    <canvas
                      ref={canvasRef}
                      className="hidden"
                    />
                    
                    {faceImageData && (
                      <div className="text-center">
                        <img
                          src={faceImageData}
                          alt="Captured face"
                          className="w-32 h-32 rounded-full mx-auto border-4 border-green-500"
                        />
                        <CheckCircle className="h-8 w-8 text-green-600 mx-auto mt-2" />
                        <p className="text-green-600 font-semibold mt-2">Face captured successfully!</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={startFaceCapture}
                      disabled={isCapturingFace || setupFaceMutation.isPending}
                      className="flex-1"
                    >
                      {isCapturingFace ? (
                        <>
                          <Eye className="h-4 w-4 mr-2" />
                          Capturing...
                        </>
                      ) : (
                        <>
                          <Camera className="h-4 w-4 mr-2" />
                          Start Face Capture
                        </>
                      )}
                    </Button>
                    
                    {faceImageData && (
                      <Button
                        onClick={submitFaceSetup}
                        disabled={setupFaceMutation.isPending}
                        variant="outline"
                      >
                        Setup Face Auth
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fingerprint" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Fingerprint className="h-5 w-5 mr-2" />
                Fingerprint Authentication Setup
                {biometricStatus?.fingerprint.enabled && (
                  <CheckCircle className="h-5 w-5 ml-2 text-green-600" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {biometricStatus?.fingerprint.enabled ? (
                <div className="text-center space-y-4">
                  <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-green-600">Fingerprint Authentication Enabled</h3>
                  <p className="text-gray-600">
                    Setup completed on {new Date(biometricStatus.fingerprint.setupDate!).toLocaleDateString()}
                  </p>
                  <Button
                    onClick={() => disableFingerprintMutation.mutate()}
                    disabled={disableFingerprintMutation.isPending}
                    variant="destructive"
                  >
                    {disableFingerprintMutation.isPending ? "Disabling..." : "Disable Fingerprint Authentication"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Use your device's fingerprint sensor or click the button below to simulate 
                    fingerprint capture for demonstration purposes.
                  </p>
                  
                  <div className="text-center">
                    <div className="relative inline-block">
                      <Fingerprint 
                        className={`h-24 w-24 mx-auto ${
                          isCapturingFingerprint ? 'text-blue-600 animate-pulse' : 'text-gray-400'
                        }`} 
                      />
                      {isCapturingFingerprint && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-full h-2 bg-gray-200 rounded-full">
                            <div 
                              className="h-2 bg-blue-600 rounded-full transition-all duration-100"
                              style={{ width: `${captureProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {fingerprintData && (
                      <div className="mt-4">
                        <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <p className="text-green-600 font-semibold">Fingerprint captured successfully!</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={startFingerprintCapture}
                      disabled={isCapturingFingerprint || setupFingerprintMutation.isPending}
                      className="flex-1"
                    >
                      {isCapturingFingerprint ? (
                        <>
                          <Fingerprint className="h-4 w-4 mr-2 animate-pulse" />
                          Scanning...
                        </>
                      ) : (
                        <>
                          <Fingerprint className="h-4 w-4 mr-2" />
                          Scan Fingerprint
                        </>
                      )}
                    </Button>
                    
                    {fingerprintData && (
                      <Button
                        onClick={submitFingerprintSetup}
                        disabled={setupFingerprintMutation.isPending}
                        variant="outline"
                      >
                        Setup Fingerprint Auth
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Security Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Security Status Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <Camera className="h-8 w-8 text-purple-600" />
              <div>
                <p className="font-semibold">Face Recognition</p>
                <div className="flex items-center">
                  {biometricStatus?.face.enabled ? (
                    <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600 mr-1" />
                  )}
                  <span className="text-sm">
                    {biometricStatus?.face.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <Fingerprint className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-semibold">Fingerprint</p>
                <div className="flex items-center">
                  {biometricStatus?.fingerprint.enabled ? (
                    <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600 mr-1" />
                  )}
                  <span className="text-sm">
                    {biometricStatus?.fingerprint.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}