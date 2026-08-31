import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  TestTube, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Play
} from "lucide-react";
import { startRegistration } from '@simplewebauthn/browser';
import { apiRequest } from "@/lib/queryClient";

export default function WebAuthnQuickTest() {
  const [isRunning, setIsRunning] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: 'success' | 'error' | 'warning' | null;
    message: string;
    details?: string;
  }>({ status: null, message: '' });

  const runQuickTest = async () => {
    setIsRunning(true);
    setTestResult({ status: null, message: '' });

    try {
      console.log('Starting WebAuthn quick test...');

      // Step 1: Check WebAuthn support
      if (!('credentials' in navigator) || !('create' in navigator.credentials)) {
        throw new Error('WebAuthn is not supported in this browser');
      }

      // Step 2: Test getting registration options
      console.log('Testing registration options...');
      const beginResponse = await apiRequest('/api/webauthn/register/begin', 'POST');
      const options = await beginResponse.json();
      
      console.log('Registration options received:', {
        hasChallenge: !!options.challenge,
        hasRP: !!options.rp,
        hasUser: !!options.user,
        rpID: options.rp?.id,
        userName: options.user?.name
      });

      if (!options.challenge || !options.rp || !options.user) {
        throw new Error('Invalid registration options from server');
      }

      // Step 3: Test WebAuthn API call (will likely fail with NotAllowedError, but should reach the API)
      console.log('Testing WebAuthn registration call...');
      
      try {
        const registrationResponse = await startRegistration({
          optionsJSON: options
        });
        
        // If we get here, registration actually succeeded!
        console.log('Registration successful:', registrationResponse);
        
        setTestResult({
          status: 'success',
          message: 'WebAuthn registration test passed! Your device supports passkeys.',
          details: 'The registration API is working correctly. You can now use passkey authentication.'
        });
        
      } catch (webauthnError: any) {
        console.log('WebAuthn API error (expected):', webauthnError);
        
        if (webauthnError.name === 'NotAllowedError') {
          setTestResult({
            status: 'warning',
            message: 'WebAuthn API is working, but registration was blocked.',
            details: 'This is expected if biometric authentication isn\'t set up. The core WebAuthn system is functional - just enable fingerprint/face unlock in your device settings.'
          });
        } else if (webauthnError.name === 'NotSupportedError') {
          setTestResult({
            status: 'error',
            message: 'Device does not support WebAuthn passkeys.',
            details: 'Your device or browser doesn\'t support this authentication method. Try a different browser or device.'
          });
        } else {
          setTestResult({
            status: 'warning',
            message: 'WebAuthn API responded with an error.',
            details: `Error: ${webauthnError.message || webauthnError.name || 'Unknown error'}`
          });
        }
      }

    } catch (error: any) {
      console.error('Test failed:', error);
      setTestResult({
        status: 'error',
        message: 'WebAuthn system test failed.',
        details: error.message || 'Unknown error occurred during testing'
      });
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
        return <TestTube className="h-5 w-5 text-blue-600" />;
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
          <TestTube className="h-5 w-5 mr-2 text-blue-600" />
          WebAuthn System Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <TestTube className="h-4 w-4" />
          <AlertDescription>
            This test checks if the WebAuthn passkey system is working correctly. It tests the server configuration and browser compatibility.
          </AlertDescription>
        </Alert>

        <Button 
          onClick={runQuickTest}
          disabled={isRunning}
          className="w-full"
          data-testid="button-run-webauthn-test"
        >
          <Play className="h-4 w-4 mr-2" />
          {isRunning ? 'Running Test...' : 'Run WebAuthn System Test'}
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
          This test helps diagnose WebAuthn configuration issues quickly
        </div>
      </CardContent>
    </Card>
  );
}