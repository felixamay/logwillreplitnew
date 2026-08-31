import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Smartphone, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Info
} from "lucide-react";

interface DiagnosticResult {
  test: string;
  status: 'pass' | 'fail' | 'warning' | 'info';
  message: string;
  action?: string;
}

export default function MobileWebAuthnDiagnostic() {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<DiagnosticResult[]>([]);

  const runDiagnostics = async () => {
    setIsRunning(true);
    setResults([]);
    
    const diagnosticResults: DiagnosticResult[] = [];

    // Test 1: Device detection
    const userAgent = navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(userAgent);
    const isAndroid = /Android/.test(userAgent);
    const isMobile = isIOS || isAndroid;
    
    diagnosticResults.push({
      test: 'Device Detection',
      status: isMobile ? 'pass' : 'info',
      message: isMobile 
        ? `Detected: ${isIOS ? 'iOS' : 'Android'} device`
        : 'Desktop/laptop detected',
    });

    // Test 2: HTTPS connection
    const isSecure = location.protocol === 'https:';
    diagnosticResults.push({
      test: 'Secure Connection',
      status: isSecure ? 'pass' : 'fail',
      message: isSecure ? 'Using HTTPS (required)' : 'Not using HTTPS - WebAuthn requires secure connection',
      action: !isSecure ? 'Ensure you are accessing the site via HTTPS' : undefined
    });

    // Test 3: WebAuthn support
    const hasWebAuthn = 'credentials' in navigator && 'create' in navigator.credentials;
    diagnosticResults.push({
      test: 'WebAuthn Support',
      status: hasWebAuthn ? 'pass' : 'fail',
      message: hasWebAuthn ? 'Browser supports WebAuthn' : 'Browser does not support WebAuthn',
      action: !hasWebAuthn ? 'Try a different browser (Chrome, Safari, Edge)' : undefined
    });

    // Test 4: User activation
    const hasUserActivation = 'userActivation' in navigator;
    if (hasUserActivation) {
      const isActive = (navigator as any).userActivation?.isActive;
      diagnosticResults.push({
        test: 'User Activation',
        status: isActive ? 'pass' : 'warning',
        message: isActive ? 'User gesture detected' : 'No recent user gesture',
        action: !isActive ? 'Click this button to activate' : undefined
      });
    }

    // Test 5: Browser-specific checks
    const isChrome = /Chrome/.test(userAgent);
    const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
    const isFirefox = /Firefox/.test(userAgent);
    
    if (isMobile) {
      if (isIOS && isSafari) {
        diagnosticResults.push({
          test: 'iOS Safari',
          status: 'pass',
          message: 'iOS Safari supports Face ID/Touch ID',
        });
      } else if (isIOS && isChrome) {
        diagnosticResults.push({
          test: 'iOS Chrome',
          status: 'warning',
          message: 'iOS Chrome has limited biometric support',
          action: 'Try Safari for better Face ID/Touch ID support'
        });
      } else if (isAndroid && isChrome) {
        diagnosticResults.push({
          test: 'Android Chrome',
          status: 'pass',
          message: 'Android Chrome supports fingerprint authentication',
        });
      } else {
        diagnosticResults.push({
          test: 'Mobile Browser',
          status: 'warning',
          message: 'Unknown mobile browser compatibility',
          action: 'Try Chrome or Safari for best results'
        });
      }
    }

    // Test 6: WebAuthn availability test
    if (hasWebAuthn) {
      try {
        // Try to check if WebAuthn is actually available (not just supported)
        const available = await navigator.credentials.get({ 
          publicKey: { 
            challenge: new Uint8Array(32),
            timeout: 1000,
            allowCredentials: []
          } 
        });
        
        diagnosticResults.push({
          test: 'WebAuthn Availability',
          status: 'pass',
          message: 'WebAuthn is functional',
        });
      } catch (error: any) {
        if (error.name === 'NotAllowedError') {
          diagnosticResults.push({
            test: 'WebAuthn Availability',
            status: 'fail',
            message: 'WebAuthn blocked - check device biometric settings',
            action: 'Enable fingerprint/face unlock in device settings'
          });
        } else if (error.name === 'NotSupportedError') {
          diagnosticResults.push({
            test: 'WebAuthn Availability',
            status: 'fail',
            message: 'Device does not support passkeys',
            action: 'Use password authentication instead'
          });
        } else {
          diagnosticResults.push({
            test: 'WebAuthn Availability',
            status: 'info',
            message: 'WebAuthn test completed (no credentials found)',
          });
        }
      }
    }

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setResults(diagnosticResults);
    setIsRunning(false);
  };

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'fail':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'pass':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'fail':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'warning':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'info':
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Smartphone className="h-5 w-5 mr-2 text-blue-600" />
          Mobile Passkey Diagnostics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            This diagnostic will test your device's compatibility with passkey authentication and identify any configuration issues.
          </AlertDescription>
        </Alert>

        <Button 
          onClick={runDiagnostics}
          disabled={isRunning}
          className="w-full"
          data-testid="button-run-diagnostics"
        >
          {isRunning ? 'Running Diagnostics...' : 'Run Mobile Passkey Diagnostics'}
        </Button>

        {results.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900 dark:text-gray-100">Diagnostic Results:</h3>
            
            {results.map((result, index) => (
              <div 
                key={index}
                className={`p-3 rounded-lg border ${getStatusColor(result.status)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(result.status)}
                    <span className="font-medium text-sm">{result.test}</span>
                  </div>
                  <Badge variant="outline" className={
                    result.status === 'pass' ? 'border-green-300 text-green-700' :
                    result.status === 'fail' ? 'border-red-300 text-red-700' :
                    result.status === 'warning' ? 'border-yellow-300 text-yellow-700' :
                    'border-blue-300 text-blue-700'
                  }>
                    {result.status.toUpperCase()}
                  </Badge>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {result.message}
                </p>
                
                {result.action && (
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 font-medium">
                    Action: {result.action}
                  </p>
                )}
              </div>
            ))}

            {/* Summary and recommendations */}
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
              <h4 className="font-medium text-sm mb-2">Summary & Next Steps:</h4>
              
              {results.filter(r => r.status === 'fail').length > 0 ? (
                <div className="text-sm text-red-700 dark:text-red-300">
                  ❌ <strong>Issues found:</strong> Passkey registration will likely fail. 
                  Follow the actions above to resolve the issues.
                </div>
              ) : results.filter(r => r.status === 'warning').length > 0 ? (
                <div className="text-sm text-yellow-700 dark:text-yellow-300">
                  ⚠️ <strong>Potential issues:</strong> Passkey registration might work but could be unreliable. 
                  Consider addressing the warnings above.
                </div>
              ) : (
                <div className="text-sm text-green-700 dark:text-green-300">
                  ✅ <strong>All systems ready:</strong> Your device should support passkey registration. 
                  If registration still fails, check your device biometric settings.
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}