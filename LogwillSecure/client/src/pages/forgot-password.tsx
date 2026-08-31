import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertCircle, Mail, ArrowLeft, Shield, CheckCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SecurityQuestion {
  id: number;
  question: string;
}

export default function ForgotPasswordPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'email' | 'questions' | 'success'>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [userId, setUserId] = useState("");
  const [questions, setQuestions] = useState<SecurityQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [error, setError] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // First, fetch user's security questions
      const response = await apiRequest("/api/security-questions/get-user-questions", "POST", { identifier });
      const result = await response.json();
      
      setQuestions(result.questions);
      setUserId(result.userId);
      setStep('questions');
    } catch (error: any) {
      setError(error.message || "User not found or no security questions set up");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuestionsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Verify security answers
      const formattedAnswers = questions.map((q, index) => ({
        questionId: q.id,
        answer: answers[index]
      }));

      await apiRequest("/api/security-answers/verify", "POST", {
        identifier,
        answers: formattedAnswers
      });

      // Send password reset email
      await apiRequest("/api/forgot-password", "POST", { email: identifier });
      
      setStep('success');
      toast({
        title: "Verification successful",
        description: "Password reset link sent to your email",
      });
    } catch (error: any) {
      setError(error.message || "Incorrect security answers");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50 p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl">
          <CardHeader className="space-y-1">
            <div className="flex items-center space-x-2">
              <Link href="/auth">
                <Button variant="ghost" size="sm" data-testid="button-back-to-login">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Login
                </Button>
              </Link>
            </div>
            <div className="flex items-center justify-center">
              {step === 'email' && <Mail className="h-8 w-8 text-blue-600 mb-2" />}
              {step === 'questions' && <Shield className="h-8 w-8 text-blue-600 mb-2" />}
              {step === 'success' && <CheckCircle className="h-8 w-8 text-green-600 mb-2" />}
            </div>
            <CardTitle className="text-2xl font-bold text-center">
              {step === 'email' && 'Forgot Password'}
              {step === 'questions' && 'Security Questions'}
              {step === 'success' && 'Check Your Email'}
            </CardTitle>
            <CardDescription className="text-center">
              {step === 'email' && 'Enter your email or username to begin password reset'}
              {step === 'questions' && 'Answer your security questions to verify your identity'}
              {step === 'success' && 'We sent a password reset link to your email'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {step === 'email' && (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="identifier">Email or Username</Label>
                  <Input
                    id="identifier"
                    type="text"
                    placeholder="Enter your email or username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    disabled={isLoading}
                    required
                    data-testid="input-identifier"
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading} data-testid="button-continue">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    "Continue"
                  )}
                </Button>
              </form>
            )}

            {step === 'questions' && (
              <form onSubmit={handleQuestionsSubmit} className="space-y-4">
                <Alert className="bg-blue-50 border-blue-200">
                  <Shield className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    Answer all security questions correctly to reset your password
                  </AlertDescription>
                </Alert>

                {questions.map((question, index) => (
                  <div key={question.id} className="space-y-2">
                    <Label htmlFor={`answer-${index}`} className="font-medium">
                      {question.question}
                    </Label>
                    <Input
                      id={`answer-${index}`}
                      type="text"
                      placeholder="Your answer"
                      value={answers[index]}
                      onChange={(e) => {
                        const newAnswers = [...answers];
                        newAnswers[index] = e.target.value;
                        setAnswers(newAnswers);
                      }}
                      disabled={isLoading}
                      required
                      data-testid={`input-security-answer-${index + 1}`}
                    />
                  </div>
                ))}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setStep('email');
                      setError(null);
                      setAnswers(["", "", ""]);
                    }}
                    disabled={isLoading}
                  >
                    Back
                  </Button>
                  <Button type="submit" className="w-full" disabled={isLoading} data-testid="button-verify-answers">
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify & Reset Password"
                    )}
                  </Button>
                </div>
              </form>
            )}

            {step === 'success' && (
              <div className="space-y-4">
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Password reset link sent! Check your email inbox and spam folder.
                  </AlertDescription>
                </Alert>

                <Button
                  className="w-full"
                  onClick={() => navigate("/auth")}
                  data-testid="button-back-to-login-success"
                >
                  Back to Login
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
