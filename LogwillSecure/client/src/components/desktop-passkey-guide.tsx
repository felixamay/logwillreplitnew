import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Monitor, 
  Settings, 
  Shield, 
  CheckCircle, 
  Key,
  Info,
  Globe,
  Computer
} from "lucide-react";

export default function DesktopPasskeyGuide() {
  const isWindows = navigator.platform.includes('Win');
  const isMac = navigator.platform.includes('Mac');
  const isDesktop = !(/Mobi|Android/i.test(navigator.userAgent));

  if (!isDesktop) {
    return null;
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Monitor className="h-5 w-5 mr-2 text-blue-600" />
          Desktop Passkey Setup
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Desktop computers can use Windows Hello, Touch ID, or PIN for secure passkey authentication.
          </AlertDescription>
        </Alert>

        {isWindows && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                <Computer className="h-3 w-3 mr-1" />
                Windows Detected
              </Badge>
            </div>
            
            <div className="space-y-2 text-sm">
              <p className="font-medium flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                Setting up Windows Hello:
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-6 text-gray-600">
                <li>Open <strong>Settings</strong> (Windows key + I)</li>
                <li>Go to <strong>Accounts</strong> → <strong>Sign-in options</strong></li>
                <li>Set up <strong>Windows Hello Face</strong>, <strong>Fingerprint</strong>, or <strong>PIN</strong></li>
                <li>Make sure your browser supports WebAuthn (Chrome, Edge, Firefox)</li>
                <li>Enable <strong>"Use Windows Hello for apps"</strong></li>
              </ol>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                <strong>Tip:</strong> If you don't have biometric hardware, you can still use a secure PIN 
                for passkey authentication.
              </p>
            </div>
          </div>
        )}

        {isMac && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                macOS Detected
              </Badge>
            </div>
            
            <div className="space-y-2 text-sm">
              <p className="font-medium flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                Setting up Touch ID / Password:
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-6 text-gray-600">
                <li>Open <strong>System Preferences</strong> → <strong>Touch ID & Password</strong></li>
                <li>Add fingerprints or ensure your password is set</li>
                <li>Enable <strong>"iTunes & App Store"</strong> and <strong>"Apple Pay"</strong></li>
                <li>Use Safari, Chrome, or Firefox for passkey support</li>
                <li>Your Mac will prompt for Touch ID or password when creating passkeys</li>
              </ol>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/20 p-3 rounded-lg">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Note:</strong> Older Macs without Touch ID can still use passkeys with 
                your system password for authentication.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-2 text-sm">
          <p className="font-medium flex items-center">
            <Globe className="h-4 w-4 text-green-600 mr-2" />
            Browser Support:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-6 text-gray-600">
            <li><strong>Chrome/Edge:</strong> Full passkey support with sync</li>
            <li><strong>Safari:</strong> Touch ID and iCloud Keychain integration</li>
            <li><strong>Firefox:</strong> Basic WebAuthn support</li>
          </ul>
        </div>

        <div className="flex items-center space-x-2 pt-2">
          <Key className="h-4 w-4 text-blue-600" />
          <span className="text-xs text-gray-600">
            Passkeys work across all your devices when synced through your browser or operating system.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}