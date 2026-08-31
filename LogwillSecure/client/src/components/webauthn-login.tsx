import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  Fingerprint, 
  CheckCircle,
  AlertCircle,
  Smartphone,
  Laptop
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { startRegistration, startAuthentication } from '@simplewebauthn/browser';

interface WebAuthnLoginProps {
  username: string;
  onBack: () => void;
  onTry2FA?: () => void;
  mode: 'login' | 'register';
}

export default function WebAuthnLogin({ username, onBack, onTry2FA, mode }: WebAuthnLoginProps) {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [supportsWebAuthn, setSupportsWebAuthn] = useState(checkWebAuthnSupport());

  // Check if WebAuthn is supported
  function checkWebAuthnSupport() {
    return typeof window !== 'undefined' && 
           'credentials' in navigator && 
           'create' in navigator.credentials && 
           'get' in navigator.credentials;
  }

  // Registration flow
  const registerMutation = useMutation({
    mutationFn: async () => {
      setIsProcessing(true);
      
      try {
        // Step 1: Get registration options from server
        const beginResponse = await apiRequest('/api/webauthn/register/begin', 'POST');
        const options = await beginResponse.json();

        // Step 2: Start registration with browser WebAuthn API (v13 API)
        const registrationResponse = await startRegistration({
          optionsJSON: options
        });

        // Step 3: Send registration response to server for verification
        const finishResponse = await apiRequest('/api/webauthn/register/finish', 'POST', registrationResponse);
        const verification = await finishResponse.json();

        if (verification.verified) {
          return verification;
        } else {
          throw new Error(verification.message || 'Registration failed');
        }
      } catch (error: any) {
        console.error('Registration error:', error);
        throw new Error(error.message || 'Registration failed');
      } finally {
        setIsProcessing(false);
      }
    },
    onSuccess: (result) => {
      toast({
        title: "Passkey Registered!",
        description: "Your fingerprint/face authentication has been set up successfully.",
      });
      
      // Refresh the page or redirect to dashboard
      setLocation("/");
    },
    onError: (error: Error) => {
      // Check if user should consider 2FA as alternative
      const suggest2FA = error.message.includes('NotAllowedError') || 
                        error.message.includes('cancelled') || 
                        error.message.includes('not supported') ||
                        error.message.includes('blocked');
      
      toast({
        title: "Passkey Setup Failed",
        description: suggest2FA 
          ? `${error.message} You can still secure your account with two-step authentication instead.`
          : error.message,
        variant: "destructive",
      });
    },
  });

  // Authentication flow  
  const authMutation = useMutation({
    mutationFn: async () => {
      setIsProcessing(true);
      
      try {
        // Step 1: Get authentication options from server
        const beginResponse = await apiRequest('/api/webauthn/authenticate/begin', 'POST', { username });
        const options = await beginResponse.json();

        // Step 2: Start authentication with browser WebAuthn API (v13 API)
        const authResponse = await startAuthentication({
          optionsJSON: options
        });

        // Step 3: Send authentication response to server for verification
        const finishResponse = await apiRequest('/api/webauthn/authenticate/finish', 'POST', {
          response: authResponse,
          username
        });
        const verification = await finishResponse.json();

        if (verification.verified) {
          return verification;
        } else {
          throw new Error(verification.message || 'Authentication failed');
        }
      } catch (error: any) {
        console.error('Authentication error:', error);
        throw new Error(error.message || 'Authentication failed');
      } finally {
        setIsProcessing(false);
      }
    },
    onSuccess: (result) => {
      queryClient.setQueryData(["/api/auth/user"], result.user);
      toast({
        title: "Login Successful!",
        description: "Welcome back! You've been authenticated using your passkey.",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      // Check if user has 2FA enabled as a fallback
      const suggest2FA = error.message.includes('NotAllowedError') || 
                        error.message.includes('cancelled') || 
                        error.message.includes('blocked') ||
                        error.message.includes('timeout');
      
      toast({
        title: "Passkey Authentication Failed",
        description: suggest2FA 
          ? `${error.message} Consider using two-step authentication instead.`
          : error.message,
        variant: "destructive",
      });
    },
  });

  const handleWebAuthnAction = () => {
    if (mode === 'register') {
      registerMutation.mutate();
    } else {
      authMutation.mutate();
    }
  };

  if (!supportsWebAuthn) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center text-center">
              <AlertCircle className="h-6 w-6 text-orange-500 mr-2" />
              WebAuthn Not Supported
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertDescription>
                Your browser or device doesn't support passkey authentication. 
                <strong>We recommend setting up two-step authentication instead</strong> for secure access to your account.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>Supported devices:</strong></p>
              <ul className="list-disc pl-4 space-y-1">
                <li>iOS with Face ID or Touch ID</li>
                <li>macOS with Touch ID</li>
                <li>Android with fingerprint or face unlock</li>
                <li>Windows with Windows Hello (fingerprint/face/PIN)</li>
                <li>Chrome, Safari, Edge, Firefox (desktop browsers)</li>
                <li>Hardware security keys (YubiKey, etc.)</li>
              </ul>
            </div>

            <div className="space-y-2">
              {onTry2FA && (
                <Button 
                  onClick={onTry2FA}
                  className="w-full"
                  data-testid="button-try-2fa-now"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Use Two-Step Authentication
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={onBack} 
                className="w-full"
                data-testid="button-back-to-login"
              >
                Back to Login
              </Button>
              {!onTry2FA && (
                <p className="text-xs text-center text-gray-500">
                  You can still secure your account with two-step authentication in your security settings.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center text-center">
            <Shield className="h-6 w-6 text-blue-600 mr-2" />
            {mode === 'register' ? 'Set Up Passkey' : 'Passkey Authentication'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <div className="flex justify-center space-x-2 sm:space-x-4">
              <div className="flex flex-col items-center p-3 sm:p-4 border rounded-lg bg-gray-50 dark:bg-gray-800 min-w-0">
                <Fingerprint className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mb-1 sm:mb-2" />
                <span className="text-xs text-gray-600 dark:text-gray-400 text-center">Touch ID</span>
                <span className="text-xs text-gray-500 dark:text-gray-500 text-center">Fingerprint</span>
              </div>
              <div className="flex flex-col items-center p-3 sm:p-4 border rounded-lg bg-gray-50 dark:bg-gray-800 min-w-0">
                <Smartphone className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mb-1 sm:mb-2" />
                <span className="text-xs text-gray-600 dark:text-gray-400 text-center">Face ID</span>
                <span className="text-xs text-gray-500 dark:text-gray-500 text-center">iOS/Android</span>
              </div>
              <div className="flex flex-col items-center p-3 sm:p-4 border rounded-lg bg-gray-50 dark:bg-gray-800 min-w-0">
                <Laptop className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mb-1 sm:mb-2" />
                <span className="text-xs text-gray-600 dark:text-gray-400 text-center">Computer</span>
                <span className="text-xs text-gray-500 dark:text-gray-500 text-center">Desktop/Laptop</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium">
                {mode === 'register' 
                  ? 'Create Your Passkey' 
                  : `Welcome back, ${username}!`
                }
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {mode === 'register'
                  ? 'Use your device\'s built-in security: Face ID, Touch ID, Windows Hello, or create a PIN. Works on all modern computers, phones, and tablets.'
                  : 'Use your registered passkey to sign in. Your device will prompt for biometric authentication, PIN, or security key.'
                }
              </p>
            </div>
          </div>

          <Button
            onClick={handleWebAuthnAction}
            disabled={isProcessing}
            className="w-full"
            data-testid={mode === 'register' ? 'button-register-passkey' : 'button-authenticate-passkey'}
          >
            <Fingerprint className="h-4 w-4 mr-2" />
            {isProcessing 
              ? (mode === 'register' ? 'Setting up...' : 'Authenticating...') 
              : (mode === 'register' ? 'Set Up Passkey' : 'Use Passkey')
            }
          </Button>

          <div className="space-y-3">
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <strong>Secure & Private:</strong> Your biometric data never leaves your device. 
                Only cryptographic keys are shared for authentication.
              </AlertDescription>
            </Alert>

            <div className="text-xs text-gray-500 space-y-1">
              <p><strong>How it works:</strong></p>
              <ul className="list-disc pl-4 space-y-1">
                <li>No passwords to remember or type</li>
                <li>Biometric data stays on your device</li>
                <li>Works across all your devices</li>
                <li>Resistant to phishing attacks</li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <Button 
              variant="outline" 
              onClick={onBack} 
              className="w-full"
              data-testid="button-back-to-login"
            >
              Back to Password Login
            </Button>
            
            {mode === 'login' && onTry2FA && (
              <Button 
                variant="outline" 
                onClick={onTry2FA}
                className="w-full text-blue-600 border-blue-200 hover:bg-blue-50"
                data-testid="button-try-2fa-instead"
              >
                <Shield className="h-4 w-4 mr-2" />
                Try Two-Step Authentication Instead
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}