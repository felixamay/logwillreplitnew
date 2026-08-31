import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Check, Key, Mail, AlertCircle } from "lucide-react";

export default function ApiKeySetup() {
  const { toast } = useToast();
  const [apiKey, setApiKey] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  const validateApiKey = (key: string) => {
    const isValidFormat = key.startsWith("re_") && key.length > 10;
    setIsValid(isValidFormat);
    return isValidFormat;
  };

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim();
    setApiKey(value);
    validateApiKey(value);
    setTestStatus('idle');
  };

  const testApiKey = async () => {
    if (!isValid) return;

    setTestStatus('testing');
    try {
      const response = await fetch('/api/test-resend-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
      });

      const result = await response.json();
      
      if (result.success) {
        setTestStatus('success');
        toast({
          title: "API Key Valid",
          description: "Resend API key is working correctly!",
        });
      } else {
        setTestStatus('error');
        toast({
          title: "API Key Invalid",
          description: result.error || "The API key is not valid",
          variant: "destructive",
        });
      }
    } catch (error) {
      setTestStatus('error');
      toast({
        title: "Test Failed",
        description: "Could not test the API key",
        variant: "destructive",
      });
    }
  };

  const saveApiKey = async () => {
    if (!isValid) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/save-resend-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
      });

      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "API Key Saved",
          description: "Resend API key has been saved successfully!",
        });
        setApiKey("");
        setIsValid(false);
        setTestStatus('idle');
      } else {
        toast({
          title: "Save Failed",
          description: result.error || "Could not save the API key",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Could not save the API key",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Email Configuration</h1>
        <p className="text-gray-600">Set up your Resend API key for email functionality</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Resend API Key Setup
          </CardTitle>
          <CardDescription>
            Configure your Resend API key to enable password reset emails, notifications, and other email features.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Instructions */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>How to get your Resend API key:</strong>
              <ol className="list-decimal pl-4 mt-2 space-y-1">
                <li>Sign up at <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">resend.com</a></li>
                <li>Go to your dashboard</li>
                <li>Create a new API key</li>
                <li>Copy the key (starts with "re_")</li>
              </ol>
            </AlertDescription>
          </Alert>

          {/* API Key Input */}
          <div className="space-y-2">
            <Label htmlFor="api-key">Resend API Key</Label>
            <Input
              id="api-key"
              type="password"
              placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              value={apiKey}
              onChange={handleApiKeyChange}
              className={`font-mono ${isValid ? 'border-green-500' : apiKey ? 'border-red-500' : ''}`}
              data-testid="input-resend-api-key"
            />
            {apiKey && (
              <p className={`text-sm ${isValid ? 'text-green-600' : 'text-red-600'}`}>
                {isValid ? '✓ Valid format' : '✗ Must start with "re_" and be longer than 10 characters'}
              </p>
            )}
          </div>

          {/* Test Button */}
          <div className="flex space-x-3">
            <Button
              onClick={testApiKey}
              disabled={!isValid || testStatus === 'testing'}
              variant="outline"
              className="flex-1"
              data-testid="button-test-api-key"
            >
              <Key className="h-4 w-4 mr-2" />
              {testStatus === 'testing' ? 'Testing...' : 'Test API Key'}
            </Button>

            <Button
              onClick={saveApiKey}
              disabled={!isValid || testStatus !== 'success' || isSubmitting}
              className="flex-1"
              data-testid="button-save-api-key"
            >
              <Check className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Saving...' : 'Save API Key'}
            </Button>
          </div>

          {/* Status Messages */}
          {testStatus === 'success' && (
            <Alert className="border-green-200 bg-green-50">
              <Check className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                API key is valid! You can now save it to enable email functionality.
              </AlertDescription>
            </Alert>
          )}

          {testStatus === 'error' && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                API key validation failed. Please check your key and try again.
              </AlertDescription>
            </Alert>
          )}

          {/* Features that will be enabled */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Email Features Enabled:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Password reset emails with professional styling</li>
              <li>• Welcome emails for new users</li>
              <li>• Support contact notifications</li>
              <li>• Estate planning reminders</li>
              <li>• Security alerts and notifications</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}