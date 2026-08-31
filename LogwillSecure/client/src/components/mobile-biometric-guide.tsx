import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Smartphone, 
  Settings, 
  Shield, 
  CheckCircle, 
  Fingerprint,
  Info
} from "lucide-react";

export default function MobileBiometricGuide() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const isMobile = isIOS || isAndroid;

  if (!isMobile) {
    return null;
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Smartphone className="h-5 w-5 mr-2 text-blue-600" />
          Mobile Biometric Setup
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Make sure biometric authentication is enabled on your device for the best passkey experience.
          </AlertDescription>
        </Alert>

        {isIOS && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                iOS Device Detected
              </Badge>
            </div>
            
            <div className="space-y-2 text-sm">
              <p className="font-medium flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                Setting up Face ID / Touch ID:
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-6 text-gray-600">
                <li>Open <strong>Settings</strong> app</li>
                <li>Go to <strong>Face ID & Passcode</strong> or <strong>Touch ID & Passcode</strong></li>
                <li>Enter your device passcode</li>
                <li>Turn on <strong>"Safari"</strong> under "Use Face ID/Touch ID For"</li>
                <li>Make sure <strong>"iTunes & App Store"</strong> is also enabled</li>
              </ol>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                <strong>Tip:</strong> Face ID works best when you look directly at your device. 
                Touch ID requires your registered fingerprint.
              </p>
            </div>
          </div>
        )}

        {isAndroid && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                Android Device Detected
              </Badge>
            </div>
            
            <div className="space-y-2 text-sm">
              <p className="font-medium flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                Setting up Biometric Authentication:
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-6 text-gray-600">
                <li>Open <strong>Settings</strong> app</li>
                <li>Go to <strong>Security</strong> or <strong>Biometrics and security</strong></li>
                <li>Select <strong>Fingerprint</strong> or <strong>Face unlock</strong></li>
                <li>Follow setup instructions to register your biometric</li>
                <li>Enable <strong>"Unlock phone"</strong> and <strong>"Confirm payments"</strong></li>
              </ol>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
              <p className="text-sm text-green-700 dark:text-green-300">
                <strong>Note:</strong> Different Android versions may have slightly different menu names. 
                Look for "Biometrics", "Security", or "Lock screen" settings.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2 pt-2">
          <Fingerprint className="h-4 w-4 text-blue-600" />
          <span className="text-xs text-gray-600">
            Your biometric data never leaves your device and is not stored by Logwill.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}