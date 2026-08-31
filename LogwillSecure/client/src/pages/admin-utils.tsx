import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Database, CheckCircle, AlertCircle } from "lucide-react";

export default function AdminUtils() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<{ success: boolean; message: string } | null>(null);
  const { toast } = useToast();

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setSeedResult(null);

    try {
      const response = await apiRequest("/api/seed-subscription-limits", "POST", {});
      const data = await response.json();
      
      setSeedResult({ success: true, message: data.message });
      toast({
        title: "Success!",
        description: data.message,
      });
    } catch (error: any) {
      setSeedResult({ success: false, message: error.message || "Failed to seed database" });
      toast({
        title: "Error",
        description: error.message || "Failed to seed database",
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Admin Utilities</h1>
          <p className="text-lg text-muted-foreground">
            Database management and setup tools
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Database className="h-8 w-8 text-blue-600" />
              <div>
                <CardTitle>Seed Subscription Plans</CardTitle>
                <CardDescription>
                  Initialize the database with subscription plan data (Basic, Professional, Premium)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Important:</strong> This should only be run once when setting up a new environment (production, staging, etc.). 
                If the data already exists, this operation will be skipped.
              </p>
            </div>

            <Button
              onClick={handleSeedDatabase}
              disabled={isSeeding}
              size="lg"
              className="w-full"
              data-testid="button-seed-database"
            >
              {isSeeding ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Seeding Database...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-5 w-5" />
                  Seed Subscription Plans
                </>
              )}
            </Button>

            {seedResult && (
              <div
                className={`flex items-start gap-3 p-4 rounded-lg border ${
                  seedResult.success
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                {seedResult.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                )}
                <div>
                  <p className={`font-medium ${seedResult.success ? "text-green-900" : "text-red-900"}`}>
                    {seedResult.success ? "Success" : "Error"}
                  </p>
                  <p className={`text-sm ${seedResult.success ? "text-green-700" : "text-red-700"}`}>
                    {seedResult.message}
                  </p>
                </div>
              </div>
            )}

            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold mb-2">What this does:</h3>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Creates Basic plan ($9/month) with limited features</li>
                <li>Creates Professional plan ($29/month) with enhanced features</li>
                <li>Creates Premium plan ($99/month) with unlimited features</li>
                <li>Sets up all plan limits and feature lists</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
