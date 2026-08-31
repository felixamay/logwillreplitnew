import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import TwoFactorSetup from "@/components/auth/two-factor-setup";
import WebAuthnSettings from "@/components/webauthn-settings";
import { 
  Shield, 
  CheckCircle2, 
  AlertTriangle,
  Key,
  Smartphone,
  Clock,
  MapPin,
  Monitor,
  Activity
} from "lucide-react";

interface MfaSettings {
  isTwoFactorEnabled?: boolean;
  isFaceRecognitionEnabled?: boolean;
  isFingerprintEnabled?: boolean;
  isVoiceBiometricEnabled?: boolean;
}

interface SecurityAlert {
  id: number;
  message: string;
  alertType: string;
  createdAt: string;
  ipAddress?: string;
}

export default function SecurityCenter() {
  const { data: mfaSettings = {}, isLoading } = useQuery<MfaSettings>({
    queryKey: ["/api/auth/mfa-settings"],
  });

  const { data: securityAlerts = [] } = useQuery<SecurityAlert[]>({
    queryKey: ["/api/auth/security-alerts"],
  });

  // Calculate security score based on enabled methods
  const getSecurityScore = () => {
    let score = 40; // Base score
    if (mfaSettings?.isTwoFactorEnabled) score += 25;
    if (mfaSettings?.isFaceRecognitionEnabled) score += 20;
    if (mfaSettings?.isFingerprintEnabled) score += 15;
    return Math.min(score, 100);
  };

  const securityScore = getSecurityScore();
  const enabledMethods = [
    mfaSettings?.isTwoFactorEnabled,
    mfaSettings?.isFaceRecognitionEnabled,
    mfaSettings?.isFingerprintEnabled
  ].filter(Boolean).length;

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Fair";
    return "Poor";
  };

  if (isLoading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-display font-semibold text-gray-900 dark:text-white">Security Center</h1>
          <p className="text-gray-600 dark:text-gray-400">Comprehensive security management for your estate planning account</p>
        </div>
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-display font-semibold text-gray-900 dark:text-white">Security Center</h1>
        <p className="text-gray-600 dark:text-gray-400">Comprehensive security management for your estate planning account</p>
      </div>

      {/* Security Score Overview */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security Score
          </CardTitle>
          <CardDescription>
            Your current security posture based on enabled authentication methods
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className={`text-3xl font-bold ${getScoreColor(securityScore)}`}>
                {securityScore}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {getScoreLabel(securityScore)} Security
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">{enabledMethods}/4</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Methods Enabled
              </div>
            </div>
          </div>
          
          <Progress value={securityScore} className="mb-4" />
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${mfaSettings?.isTwoFactorEnabled ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span>2FA</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${mfaSettings?.isVoiceBiometricEnabled ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span>Voice</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${mfaSettings?.isFaceRecognitionEnabled ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span>Face</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${mfaSettings?.isFingerprintEnabled ? 'bg-green-500' : 'bg-gray-300'}`} />
              <span>Fingerprint</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Methods */}
      <Tabs defaultValue="authentication" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="authentication">Authentication</TabsTrigger>
          <TabsTrigger value="activity">Security Activity</TabsTrigger>
          <TabsTrigger value="settings">Advanced Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="authentication" className="space-y-6">
          <WebAuthnSettings />
          <TwoFactorSetup />
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Recent Security Activity
              </CardTitle>
              <CardDescription>
                Monitor your account's security events and alerts
              </CardDescription>
            </CardHeader>
            <CardContent>
              {securityAlerts.length > 0 ? (
                <div className="space-y-4">
                  {securityAlerts.slice(0, 10).map((alert, index: number) => (
                    <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className={`p-2 rounded-lg ${
                        alert.alertType === 'success' ? 'bg-green-100 text-green-600' : 
                        alert.alertType === 'warning' ? 'bg-yellow-100 text-yellow-600' : 
                        'bg-red-100 text-red-600'
                      }`}>
                        {alert.alertType === 'success' ? <CheckCircle2 className="w-4 h-4" /> : 
                         <AlertTriangle className="w-4 h-4" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{alert.message}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(alert.createdAt).toLocaleString()}
                          </span>
                          {alert.ipAddress && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {alert.ipAddress}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Alert>
                  <Activity className="h-4 w-4" />
                  <AlertDescription>
                    No security activity recorded yet. Security events will appear here as they occur.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-5 h-5" />
                Active Sessions
              </CardTitle>
              <CardDescription>
                Manage your active login sessions across devices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <Smartphone className="h-4 w-4" />
                <AlertDescription>
                  Session management features are coming soon. You'll be able to view and revoke active sessions from different devices.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                Security Recommendations
              </CardTitle>
              <CardDescription>
                Enhance your account security with these recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!mfaSettings?.isTwoFactorEnabled && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Enable Two-Factor Authentication:</strong> Add an extra layer of security with 2FA using an authenticator app.
                  </AlertDescription>
                </Alert>
              )}
              
              {enabledMethods < 2 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Add Biometric Authentication:</strong> Enable voice, face, or fingerprint authentication for enhanced security.
                  </AlertDescription>
                </Alert>
              )}

              {securityScore >= 90 && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Excellent Security:</strong> Your account has strong security measures in place. Keep monitoring for any suspicious activity.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}