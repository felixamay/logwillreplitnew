import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  ArrowLeft, 
  Key, 
  Fingerprint, 
  Smartphone,
  Lock,
  CheckCircle
} from "lucide-react";

interface AuthMethodChoiceProps {
  username: string;
  availableMethods: string[];
  onMethodSelect: (method: string) => void;
  onBack: () => void;
  isLoading?: boolean;
}

export default function AuthMethodChoice({ 
  username, 
  availableMethods, 
  onMethodSelect, 
  onBack,
  isLoading = false
}: AuthMethodChoiceProps) {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  const methodConfig = {
    '2fa': {
      title: 'Authenticator App',
      description: 'Use your authenticator app to generate a 6-digit code',
      icon: Smartphone,
      color: 'bg-blue-500',
      details: 'Google Authenticator, Authy, or similar apps'
    },
    'passkey': {
      title: 'Passkey',
      description: 'Use your fingerprint, face, or device PIN',
      icon: Fingerprint,
      color: 'bg-green-500',
      details: 'Biometric authentication via your device'
    },
    'face': {
      title: 'Face Recognition',
      description: 'Use facial recognition to authenticate',
      icon: Key,
      color: 'bg-purple-500',
      details: 'Camera-based facial verification'
    }
  };

  const handleContinue = () => {
    if (selectedMethod) {
      onMethodSelect(selectedMethod);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1 text-center">
        <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
          <Shield className="w-6 h-6 text-blue-600" />
        </div>
        <CardTitle>Choose Authentication Method</CardTitle>
        <CardDescription>
          Select how you'd like to complete your login
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <Alert>
          <Lock className="h-4 w-4" />
          <AlertDescription>
            Logged in as: <strong>{username}</strong>
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          {availableMethods.map((method) => {
            const config = methodConfig[method as keyof typeof methodConfig];
            if (!config) return null;

            const IconComponent = config.icon;
            const isSelected = selectedMethod === method;

            return (
              <div
                key={method}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedMethod(method)}
                data-testid={`auth-method-${method}`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${config.color} text-white`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{config.title}</h3>
                    <p className="text-sm text-gray-600">{config.description}</p>
                    <p className="text-xs text-gray-500 mt-1">{config.details}</p>
                  </div>
                  {isSelected && (
                    <CheckCircle className="w-5 h-5 text-blue-500" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <Button
            onClick={handleContinue}
            disabled={!selectedMethod || isLoading}
            className="w-full"
            data-testid="button-continue-auth"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            ) : (
              `Continue with ${selectedMethod && methodConfig[selectedMethod as keyof typeof methodConfig]?.title}`
            )}
          </Button>
          
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onBack}
            data-testid="button-back-to-login"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Login
          </Button>
        </div>

        <div className="text-center text-sm text-gray-500">
          <p>
            Having trouble with authentication?{' '}
            <a href="/contact-support" className="text-blue-600 hover:underline">
              Contact Support
            </a>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}