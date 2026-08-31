import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Key, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Play,
  Loader2
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function WebAuthnFallbackTest() {
  const [isRunning, setIsRunning] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: 'success' | 'error' | 'warning' | null;
    message: string;
    details?: string;
  }>({ status: null, message: '' });

  const runFallbackTest = async () => {
    setIsRunning(true);
    setTestResult({ status: null, message: '' });

    try {
      console.log('Starting WebAuthn fallback registration test...');

      // Test basic WebAuthn registration with native browser API
      const beginResponse = await apiRequest('/api/webauthn/register/begin', 'POST');
      const options = await beginResponse.json();
      
      console.log('Using native WebAuthn API directly...');
      
      // Use native WebAuthn API instead of SimpleWebAuthn wrapper
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0)),
          rp: options.rp,
          user: {
            id: Uint8Array.from(atob(options.user.id), c => c.charCodeAt(0)),
            name: options.user.name,
            displayName: options.user.displayName,
          },
          pubKeyCredParams: options.pubKeyCredParams,
          authenticatorSelection: {
            authenticatorAttachment: 'platform', // Try platform first
            userVerification: 'discouraged', // Don't require biometrics
            residentKey: 'discouraged',
          },
          timeout: 120000, // 2 minutes
          attestation: 'none',
          excludeCredentials: options.excludeCredentials || [],
        }
      });

      if (credential) {
        console.log('Native WebAuthn registration successful!', credential);
        
        setTestResult({
          status: 'success',
          message: 'Native WebAuthn registration succeeded!',
          details: 'Your browser and device support WebAuthn, but there might be a configuration issue with the wrapper library. The core functionality works.'
        });
      } else {
        setTestResult({
          status: 'warning',
          message: 'Registration returned null credential.',
          details: 'The API completed but no credential was created. This might indicate a browser security restriction.'
        });
      }

    } catch (error: any) {
      console.log('Native WebAuthn error:', error);
      
      if (error.name === 'NotAllowedError') {
        setTestResult({
          status: 'error',
          message: 'WebAuthn registration is blocked by browser security.',
          details: 'Even with permissive settings, the browser is blocking WebAuthn. This might be due to: 1) Missing HTTPS in certain browser contexts 2) Browser security policies 3) Device-specific restrictions. Try a different browser or check browser permissions.'
        });
      } else if (error.name === 'NotSupportedError') {
        setTestResult({
          status: 'error',
          message: 'WebAuthn is not supported.',
          details: 'Your browser or device does not support WebAuthn at all. Use password-based authentication instead.'
        });
      } else if (error.name === 'InvalidStateError') {
        setTestResult({
          status: 'warning',
          message: 'Authenticator already registered.',
          details: 'There might be an existing credential causing conflicts. Try clearing browser data or using a different device.'
        });
      } else {
        setTestResult({
          status: 'warning',
          message: 'WebAuthn registration failed with unknown error.',
          details: `Error: ${error.message || error.name || 'Unknown error'}. This suggests the WebAuthn API is accessible but encountering specific restrictions.`
        });
      }
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = () => {
    switch (testResult.status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Key className="h-5 w-5 text-blue-600" />;
    }
  };

  const getStatusColor = () => {
    switch (testResult.status) {
      case 'success':
        return 'border-green-200 bg-green-50 dark:bg-green-900/20';
      case 'error':
        return 'border-red-200 bg-red-50 dark:bg-red-900/20';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20';
      default:
        return 'border-blue-200 bg-blue-50 dark:bg-blue-900/20';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Key className="h-5 w-5 mr-2 text-blue-600" />
          Native WebAuthn Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Key className="h-4 w-4" />
          <AlertDescription>
            This test uses the native browser WebAuthn API directly to bypass library-specific issues and test raw device compatibility.
          </AlertDescription>
        </Alert>

        <Button 
          onClick={runFallbackTest}
          disabled={isRunning}
          className="w-full"
          data-testid="button-run-native-webauthn-test"
        >
          {isRunning ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Testing Native WebAuthn...
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" />
              Test Native Browser WebAuthn
            </>
          )}
        </Button>

        {testResult.status && (
          <div className={`p-4 rounded-lg border ${getStatusColor()}`}>
            <div className="flex items-center space-x-2 mb-2">
              {getStatusIcon()}
              <Badge variant="outline" className={
                testResult.status === 'success' ? 'border-green-300 text-green-700' :
                testResult.status === 'error' ? 'border-red-300 text-red-700' :
                'border-yellow-300 text-yellow-700'
              }>
                {testResult.status.toUpperCase()}
              </Badge>
            </div>
            
            <h4 className="font-medium text-sm mb-1">{testResult.message}</h4>
            
            {testResult.details && (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                {testResult.details}
              </p>
            )}
          </div>
        )}

        <div className="text-xs text-gray-500 text-center pt-2">
          Tests raw WebAuthn capability without library wrappers
        </div>
      </CardContent>
    </Card>
  );
}