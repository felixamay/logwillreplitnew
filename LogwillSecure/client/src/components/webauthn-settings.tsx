import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Fingerprint, 
  CheckCircle,
  AlertCircle,
  Smartphone,
  Laptop,
  Trash2,
  Plus,
  Key
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { startRegistration } from '@simplewebauthn/browser';
import MobileBiometricGuide from './mobile-biometric-guide';
import DesktopPasskeyGuide from './desktop-passkey-guide';
import PasskeyTroubleshooting from './passkey-troubleshooting';



interface WebAuthnCredential {
  id: string;
  credentialId: string;
  deviceType: string;
  credentialName: string;
  createdAt: string;
  lastUsed: string | null;
  backupEligible: boolean;
  backupState: boolean;
  transports: string;
}

interface WebAuthnStatus {
  enabled: boolean;
  credentialCount: number;
}

export default function WebAuthnSettings() {
  const { toast } = useToast();
  const [isRegistering, setIsRegistering] = useState(false);

  // Check if WebAuthn is supported
  const supportsWebAuthn = typeof window !== 'undefined' && 
    'credentials' in navigator && 
    'create' in navigator.credentials && 
    'get' in navigator.credentials;

  // Fetch WebAuthn status
  const { data: status, isLoading: statusLoading } = useQuery<WebAuthnStatus>({
    queryKey: ['/api/webauthn/status'],
  });

  // Fetch WebAuthn credentials
  const { data: credentials = [], isLoading: credentialsLoading } = useQuery<WebAuthnCredential[]>({
    queryKey: ['/api/webauthn/credentials'],
  });

  // Register new credential
  const registerMutation = useMutation({
    mutationFn: async () => {
      setIsRegistering(true);
      
      try {
        // Check if WebAuthn is available and ready
        if (!supportsWebAuthn) {
          throw new Error('WebAuthn is not supported on this device or browser');
        }
        
        // Ensure we have user activation (required for WebAuthn)
        if (!navigator.userActivation?.isActive) {
          console.warn('User activation may not be active for WebAuthn');
          // Give a brief moment for the activation to register
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        // Step 1: Get registration options from server
        const beginResponse = await apiRequest('/api/webauthn/register/begin', 'POST');
        const options = await beginResponse.json();

        // Step 2: Start registration with browser WebAuthn API
        console.log('Starting registration with options:', options);
        
        // Ensure we have the correct format for startRegistration
        if (!options.challenge || !options.rp || !options.user) {
          throw new Error('Invalid registration options received from server');
        }
        
        // Use startRegistration with correct v13 API structure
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
        // Provide more specific error messages for common WebAuthn errors
        if (error.name === 'NotAllowedError') {
          throw new Error('Registration was cancelled or blocked. This can happen if: 1) You cancelled the biometric prompt 2) Your device doesn\'t support passkeys 3) Biometric authentication is disabled in settings. Try enabling fingerprint/face unlock in your device settings first.');
        } else if (error.name === 'InvalidStateError') {
          throw new Error('This authenticator is already registered. Try using a different device or security key.');
        } else if (error.name === 'NotSupportedError') {
          throw new Error('Your browser or device does not support passkey authentication. Try using a different browser or device.');
        } else if (error.name === 'SecurityError') {
          throw new Error('Security error occurred. Make sure you are on a secure connection (HTTPS).');
        } else if (error.name === 'TimeoutError') {
          throw new Error('Registration timed out. Please try again and respond to the prompt more quickly.');
        } else {
          throw new Error(error.message || `Registration failed: ${error.name || 'Unknown error'}`);
        }
      } finally {
        setIsRegistering(false);
      }
    },
    onSuccess: () => {
      toast({
        title: "Passkey Added!",
        description: "Your new passkey has been registered successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/webauthn/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/webauthn/credentials'] });
    },
    onError: (error: Error) => {
      // Check if user should consider 2FA as alternative
      const suggest2FA = error.message.includes('NotAllowedError') || 
                        error.message.includes('cancelled') || 
                        error.message.includes('not supported') ||
                        error.message.includes('blocked') ||
                        error.message.includes('timeout');
      
      toast({
        title: "Passkey Registration Failed",
        description: suggest2FA 
          ? `${error.message} Consider enabling two-step authentication instead for secure access.`
          : error.message,
        variant: "destructive",
      });
    },
  });

  // Delete credential
  const deleteMutation = useMutation({
    mutationFn: async (credentialId: string) => {
      const response = await apiRequest(`/api/webauthn/credentials/${credentialId}`, 'DELETE');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Passkey Removed",
        description: "The passkey has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/webauthn/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/webauthn/credentials'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Deletion Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDeviceIcon = (deviceType: string, transports: string) => {
    if (transports?.includes('usb')) {
      return <Key className="h-5 w-5 text-blue-600" />;
    }
    if (deviceType === 'multiDevice' || transports?.includes('hybrid')) {
      return <Smartphone className="h-5 w-5 text-green-600" />;
    }
    return <Laptop className="h-5 w-5 text-purple-600" />;
  };

  if (statusLoading || credentialsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Passkey Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!supportsWebAuthn) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Passkey Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your browser or device doesn't support passkey authentication. 
              <strong>We recommend setting up two-step authentication instead</strong> to secure your account.
            </AlertDescription>
          </Alert>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800 font-medium mb-2">Alternative Security Option:</p>
            <p className="text-sm text-blue-700">
              You can still protect your account by enabling two-step authentication with an authenticator app 
              like Google Authenticator or Authy in your security settings.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Passkey Authentication
          </div>
          <Badge variant={status?.enabled ? "default" : "secondary"}>
            {status?.credentialCount || 0} passkey{(status?.credentialCount || 0) !== 1 ? 's' : ''}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-medium">Secure Authentication</h3>
              <p className="text-sm text-gray-600">
                Use your device's biometric authentication (fingerprint, Face ID, or Windows Hello) 
                to sign in securely without passwords.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center p-3 border rounded-lg text-center">
              <Fingerprint className="h-6 w-6 text-blue-600 mb-2" />
              <span className="text-xs text-gray-600">Fingerprint</span>
            </div>
            <div className="flex flex-col items-center p-3 border rounded-lg text-center">
              <Smartphone className="h-6 w-6 text-green-600 mb-2" />
              <span className="text-xs text-gray-600">Face ID</span>
            </div>
            <div className="flex flex-col items-center p-3 border rounded-lg text-center">
              <Laptop className="h-6 w-6 text-purple-600 mb-2" />
              <span className="text-xs text-gray-600">Windows Hello</span>
            </div>
          </div>

          <Button
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              
              // Ensure user gesture for WebAuthn - call directly in click handler
              try {
                await registerMutation.mutateAsync();
              } catch (error) {
                // Error is already handled by mutation onError
                console.log('Registration failed:', error);
              }
            }}
            disabled={isRegistering}
            className="w-full"
            data-testid="button-add-passkey"
          >
            <Plus className="h-4 w-4 mr-2" />
            {isRegistering ? 'Adding Passkey...' : 'Add New Passkey'}
          </Button>
        </div>

        {credentials.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium">Your Passkeys</h3>
            <div className="space-y-3">
              {credentials.map((credential) => (
                <div 
                  key={credential.credentialId} 
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    {getDeviceIcon(credential.deviceType, credential.transports)}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-sm">
                          {credential.credentialName || 'Unnamed Device'}
                        </span>
                        {credential.backupEligible && (
                          <Badge variant="secondary" className="text-xs">
                            Synced
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Added: {formatDate(credential.createdAt)}</div>
                        {credential.lastUsed && (
                          <div>Last used: {formatDate(credential.lastUsed)}</div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteMutation.mutate(credential.credentialId)}
                    disabled={deleteMutation.isPending}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    data-testid={`button-delete-passkey-${credential.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Setup guides for different platforms */}
        <div className="space-y-4">
          <MobileBiometricGuide />
          <DesktopPasskeyGuide />
          <PasskeyTroubleshooting />
        </div>

        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            <strong>Security Features:</strong>
            <ul className="list-disc pl-4 mt-2 space-y-1">
              <li>Biometric data never leaves your device</li>
              <li>Resistant to phishing and password attacks</li>
              <li>Works across all your authenticated devices</li>
              <li>Can be used as primary or backup authentication</li>
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}