import { useState } from "react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { AlertCircle, Send, CheckCircle, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { useAuth } from "@/hooks/useAuth";

const contactSupportSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactSupportForm = z.infer<typeof contactSupportSchema>;

export default function ContactSupportPage() {
  useDocumentTitle("Contact Support", "Get help with your Logwill account. Our support team is here to assist you with any questions about estate planning.");
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ContactSupportForm>({
    resolver: zodResolver(contactSupportSchema),
    defaultValues: {
      name: user ? `${(user as any).firstName || ""} ${(user as any).lastName || ""}`.trim() || (user as any).username : "",
      email: (user as any)?.email || "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (data: ContactSupportForm) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest("/api/contact-support", "POST", data);
      const result = await response.json();
      setSuccess(true);
      form.reset({
        name: data.name,
        email: data.email,
        subject: "",
        message: "",
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to send support request");
    } finally {
      setIsLoading(false);
    }
  };

  const content = (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold">Contact Support</CardTitle>
              <CardDescription>
                Need help? Send us a message and we'll get back to you as soon as possible.
              </CardDescription>
              <div className="mt-3 text-sm text-gray-600">
                Email us directly at:{" "}
                <a href="mailto:support@logwill.com" className="text-blue-600 hover:text-blue-700 font-medium" data-testid="link-support-email">
                  support@logwill.com
                </a>
              </div>
            </div>
            {!user && (
              <Link href="/auth">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Login
                </Button>
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {success && (
            <Alert className="mb-4">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Your support request has been sent successfully! We'll get back to you soon.
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your full name"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Enter your email"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Brief description of your issue"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Please provide details about your issue or question..."
                        className="min-h-[120px]"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  "Sending..."
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Support Request
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );

  // If user is authenticated, wrap in dashboard layout
  if (user) {
    return <DashboardLayout>{content}</DashboardLayout>;
  }

  // If not authenticated, show standalone page
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      {content}
    </div>
  );
}