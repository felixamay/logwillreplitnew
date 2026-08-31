import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Settings, 
  Smartphone, 
  Monitor, 
  CheckCircle,
  ExternalLink
} from "lucide-react";

export default function PasskeyTroubleshooting() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const isMobile = isIOS || isAndroid;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2 text-orange-600" />
          Passkey Setup Troubleshooting
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Registration Failed?</strong> Follow these device-specific steps to enable passkey support.
          </AlertDescription>
        </Alert>

        {/* Mobile-specific instructions */}
        {isMobile && (
          <div className="space-y-4">
            {isIOS && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    <Smartphone className="h-3 w-3 mr-1" />
                    iOS Device
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Step 1: Enable Face ID / Touch ID</h3>
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg space-y-2">
                    <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li>Open <strong>Settings</strong> app</li>
                      <li>Go to <strong>Face ID & Passcode</strong> (or <strong>Touch ID & Passcode</strong>)</li>
                      <li>Enter your device passcode</li>
                      <li>Make sure <strong>Safari</strong> is enabled</li>
                      <li>Enable <strong>iTunes & App Store</strong></li>
                    </ol>
                  </div>

                  <h3 className="font-medium text-gray-900">Step 2: Safari Settings</h3>
                  <div className="bg-gray-50 dark:bg-gray-900/20 p-4 rounded-lg space-y-2">
                    <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li>Open <strong>Settings</strong> → <strong>Safari</strong></li>
                      <li>Scroll down to <strong>Privacy & Security</strong></li>
                      <li>Make sure <strong>Prevent Cross-Site Tracking</strong> is ON</li>
                      <li>Ensure <strong>Fraudulent Website Warning</strong> is ON</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            {isAndroid && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <Smartphone className="h-3 w-3 mr-1" />
                    Android Device
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Step 1: Enable Screen Lock & Biometrics</h3>
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg space-y-2">
                    <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li>Open <strong>Settings</strong> app</li>
                      <li>Go to <strong>Security</strong> or <strong>Biometrics and security</strong></li>
                      <li>Set up <strong>Screen lock</strong> (PIN, pattern, or password)</li>
                      <li>Add <strong>Fingerprint</strong> or <strong>Face unlock</strong></li>
                      <li>Enable biometric authentication for apps</li>
                    </ol>
                  </div>

                  <h3 className="font-medium text-gray-900">Step 2: Chrome Settings</h3>
                  <div className="bg-gray-50 dark:bg-gray-900/20 p-4 rounded-lg space-y-2">
                    <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li>Open <strong>Chrome</strong> app</li>
                      <li>Tap <strong>⋮ Menu</strong> → <strong>Settings</strong></li>
                      <li>Go to <strong>Privacy and security</strong></li>
                      <li>Enable <strong>Safe Browsing</strong></li>
                      <li>Make sure JavaScript is enabled</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Desktop instructions */}
        {!isMobile && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                <Monitor className="h-3 w-3 mr-1" />
                Desktop Computer
              </Badge>
            </div>

            <div className="space-y-3">
              <h3 className="font-medium text-gray-900">Enable Windows Hello or Touch ID</h3>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg space-y-2">
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                  <strong>Windows:</strong> Settings → Accounts → Sign-in options → Set up Windows Hello
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <strong>Mac:</strong> System Preferences → Touch ID & Password → Add fingerprint
                </p>
              </div>

              <h3 className="font-medium text-gray-900">Browser Requirements</h3>
              <div className="bg-gray-50 dark:bg-gray-900/20 p-4 rounded-lg">
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  <li>Use Chrome 67+, Safari 14+, Edge 85+, or Firefox 95+</li>
                  <li>Ensure you're on a secure HTTPS connection</li>
                  <li>Allow permission prompts when they appear</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Common troubleshooting */}
        <div className="space-y-3">
          <h3 className="font-medium text-gray-900">Still Not Working?</h3>
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <CheckCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Try These Steps:</p>
                <ul className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
                  <li>• Restart your browser and try again</li>
                  <li>• Clear browser cache and cookies</li>
                  <li>• Try in an incognito/private browsing window</li>
                  <li>• Update your browser to the latest version</li>
                  <li>• Test on a different device to confirm compatibility</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-800 dark:text-red-200">Alternative Options:</p>
                <ul className="text-xs text-red-700 dark:text-red-300 space-y-1">
                  <li>• Use password-based login for now</li>
                  <li>• Set up two-factor authentication instead</li>
                  <li>• Try registration from a different device</li>
                  <li>• Contact support if issues persist</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <p className="text-xs text-gray-500 text-center">
            Passkeys are a new technology and device support varies. Your security data never leaves your device.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}