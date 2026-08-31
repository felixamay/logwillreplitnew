import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Shield, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SecurityQuestion {
  id: number;
  question: string;
}

export default function SecurityQuestionsSetup() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([0, 0, 0]);
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);

  // Fetch security questions
  const { data: questions, isLoading } = useQuery<SecurityQuestion[]>({
    queryKey: ["/api/security-questions"],
  });

  // Save security answers mutation
  const saveAnswersMutation = useMutation({
    mutationFn: async (data: Array<{ questionId: number; answer: string }>) => {
      return apiRequest("/api/security-answers", "POST", { answers: data });
    },
    onSuccess: () => {
      toast({
        title: "Security questions set up",
        description: "Your account is now protected with security questions",
      });
      navigate("/");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save security questions",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all questions are selected and answered
    for (let i = 0; i < 3; i++) {
      if (!selectedQuestions[i] || !answers[i].trim()) {
        toast({
          title: "Incomplete",
          description: "Please select and answer all 3 security questions",
          variant: "destructive",
        });
        return;
      }
    }

    // Check for duplicate questions
    const uniqueQuestions = new Set(selectedQuestions);
    if (uniqueQuestions.size !== 3) {
      toast({
        title: "Duplicate questions",
        description: "Please select 3 different questions",
        variant: "destructive",
      });
      return;
    }

    const formattedAnswers = selectedQuestions.map((questionId, index) => ({
      questionId,
      answer: answers[index],
    }));

    saveAnswersMutation.mutate(formattedAnswers);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Shield className="h-6 w-6 text-blue-600" />
          </div>
          <CardTitle className="text-2xl">Set Up Security Questions</CardTitle>
          <CardDescription>
            Choose 3 security questions to help recover your account if you forget your password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6 bg-blue-50 border-blue-200">
            <CheckCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Choose questions only you know the answers to. Answers are case-insensitive.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-6">
            {[0, 1, 2].map((index) => (
              <div key={index} className="space-y-3 p-4 border rounded-lg bg-gray-50">
                <Label className="text-lg font-medium">
                  Security Question {index + 1}
                </Label>
                <select
                  value={selectedQuestions[index] || ""}
                  onChange={(e) => {
                    const newQuestions = [...selectedQuestions];
                    newQuestions[index] = parseInt(e.target.value);
                    setSelectedQuestions(newQuestions);
                  }}
                  className="w-full h-10 px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  data-testid={`select-question-${index + 1}`}
                >
                  <option value="">Select a question</option>
                  {questions?.filter((q) => {
                    // Filter out questions already selected in other dropdowns
                    const otherSelectedQuestions = selectedQuestions.filter((_, i) => i !== index);
                    return !otherSelectedQuestions.includes(q.id);
                  }).map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.question}
                    </option>
                  ))}
                </select>

                <Input
                  type="text"
                  placeholder="Your answer"
                  value={answers[index]}
                  onChange={(e) => {
                    const newAnswers = [...answers];
                    newAnswers[index] = e.target.value;
                    setAnswers(newAnswers);
                  }}
                  data-testid={`input-answer-${index + 1}`}
                />
              </div>
            ))}

            <Button
              type="submit"
              className="w-full h-12"
              disabled={saveAnswersMutation.isPending}
              data-testid="button-save-security-questions"
            >
              {saveAnswersMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Security Questions"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
