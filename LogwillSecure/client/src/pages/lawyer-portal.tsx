import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Search, 
  MessageSquare, 
  FileText, 
  UserPlus, 
  CheckCircle, 
  XCircle, 
  Clock,
  Scale,
  MapPin,
  Phone,
  Mail
} from "lucide-react";

interface Lawyer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
  barNumber: string;
  state: string;
  firm?: string;
  specializations: string[];
  isVerified: boolean;
  createdAt: string;
}

interface Assignment {
  id: number;
  clientId: string;
  lawyerId: string;
  status: string;
  assignedAt: string;
  acceptedAt?: string;
  notes?: string;
}

interface DocumentReview {
  id: number;
  documentId: number;
  lawyerId: string;
  status: string;
  comments?: string;
  reviewedAt?: string;
  createdAt: string;
}

interface Message {
  id: number;
  senderId: string;
  receiverId: string;
  senderType: string;
  subject: string;
  message: string;
  isRead: boolean;
  sentAt: string;
}

export default function LawyerPortal() {
  const [searchState, setSearchState] = useState("");
  const [searchSpecialization, setSearchSpecialization] = useState("");
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [messageSubject, setMessageSubject] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  // Check if user is admin
  const isAdmin = user?.userRole === 'admin';

  // Fetch available lawyers (only for admin users)
  const { data: lawyersResponse } = useQuery<any>({
    queryKey: ["/api/lawyers/search", searchState, searchSpecialization],
    queryFn: async () => {
      if (!isAdmin) {
        return []; // Return empty array for non-admin users
      }
      const response = await apiRequest(`/api/lawyers/search?state=${searchState}&specialization=${searchSpecialization}`, "GET");
      return await response.json();
    },
    enabled: isAdmin, // Only enable query for admin users
  });
  const lawyers = Array.isArray(lawyersResponse) ? lawyersResponse : [];

  // Fetch user's lawyer assignments
  const { data: assignmentsResponse } = useQuery<any>({
    queryKey: ["/api/client/assignments"],
    queryFn: async () => {
      const response = await apiRequest("/api/client/assignments", "GET");
      return await response.json();
    },
  });
  const assignments = Array.isArray(assignmentsResponse) ? assignmentsResponse : [];

  // Fetch messages
  const { data: messagesResponse } = useQuery<any>({
    queryKey: ["/api/messages"],
    queryFn: async () => {
      const response = await apiRequest("/api/messages?type=client", "GET");
      return await response.json();
    },
  });
  const messages = Array.isArray(messagesResponse) ? messagesResponse : [];

  // Request lawyer assignment
  const assignLawyerMutation = useMutation({
    mutationFn: async (lawyerId: string) => {
      const response = await apiRequest("/api/client/assignments", "POST", { lawyerId, notes: "Assignment request from client" });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Assignment Requested",
        description: "Your request has been sent to the lawyer.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/client/assignments"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to request lawyer assignment.",
        variant: "destructive",
      });
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { receiverId: string; subject: string; message: string; senderType: string }) => {
      const response = await apiRequest("/api/messages", "POST", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Message Sent",
        description: "Your message has been sent successfully.",
      });
      setMessageSubject("");
      setMessageContent("");
      setSelectedLawyer(null);
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message.",
        variant: "destructive",
      });
    },
  });

  const handleRequestAssignment = (lawyerId: string) => {
    assignLawyerMutation.mutate(lawyerId);
  };

  const handleSendMessage = () => {
    if (!selectedLawyer || !messageSubject || !messageContent) return;
    
    sendMessageMutation.mutate({
      receiverId: selectedLawyer.id,
      subject: messageSubject,
      message: messageContent,
      senderType: "client",
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      accepted: "default",
      declined: "destructive",
      terminated: "outline",
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const states = [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
    "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
    "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
    "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
    "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
    "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
    "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
    "Wisconsin", "Wyoming"
  ];

  const specializations = [
    "Estate Planning", "Probate Law", "Tax Law", "Elder Law", "Trust Administration",
    "Business Law", "Real Estate Law", "Family Law", "Disability Planning"
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Lawyer Portal</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Connect with qualified estate planning attorneys
          </p>
        </div>
      </div>

      <Tabs defaultValue="search" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="search" className="text-xs sm:text-sm">Find Lawyers</TabsTrigger>
          <TabsTrigger value="assignments" className="text-xs sm:text-sm">My Assignments</TabsTrigger>
          <TabsTrigger value="messages" className="text-xs sm:text-sm">Messages</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-4 pt-6">
          {!isAdmin ? (
            <Card>
              <CardContent className="py-8 sm:py-12 text-center px-4">
                <Search className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">Lawyer Search Restricted</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4">
                  Lawyer search functionality is only available for administrators.
                </p>
                <p className="text-xs sm:text-sm text-gray-500">
                  If you need to find a lawyer, please contact your administrator for assistance.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search Lawyers (Admin Access)
                </CardTitle>
                <CardDescription>
                  Find qualified estate planning attorneys in your area
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Select value={searchState} onValueChange={setSearchState}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map((state) => (
                          <SelectItem key={state} value={state}>
                            {state}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="specialization">Specialization</Label>
                    <Select value={searchSpecialization} onValueChange={setSearchSpecialization}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select specialization" />
                      </SelectTrigger>
                      <SelectContent>
                        {specializations.map((spec) => (
                          <SelectItem key={spec} value={spec}>
                            {spec}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {isAdmin && (
            <div className="grid gap-4">
              {lawyers.map((lawyer: Lawyer) => (
              <Card key={lawyer.id}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex gap-3 sm:gap-4 flex-1">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <Scale className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                      </div>
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm sm:text-base">
                            {lawyer.firstName} {lawyer.lastName}
                          </h3>
                          {lawyer.isVerified && (
                            <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground truncate">
                          {lawyer.firm || "Independent Practice"}
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 gap-1 text-xs sm:text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {lawyer.state}
                          </div>
                          <div className="flex items-center gap-1">
                            <Scale className="h-3 w-3" />
                            Bar #{lawyer.barNumber}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {lawyer.specializations.map((spec, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-col sm:flex-row w-full sm:w-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedLawyer(lawyer)}
                        className="w-full sm:w-auto text-xs sm:text-sm"
                      >
                        <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                        Message
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleRequestAssignment(lawyer.id)}
                        disabled={assignLawyerMutation.isPending}
                        className="w-full sm:w-auto text-xs sm:text-sm"
                      >
                        <UserPlus className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                        Request Assignment
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4 pt-6">
          <Card>
            <CardHeader>
              <CardTitle>My Lawyer Assignments</CardTitle>
              <CardDescription>
                Track your lawyer assignment requests and status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {assignments.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">
                  No lawyer assignments yet. Search for lawyers to get started.
                </p>
              ) : (
                <div className="space-y-4">
                  {assignments.map((assignment: Assignment) => (
                    <div key={assignment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Assignment #{assignment.id}</p>
                        <p className="text-sm text-muted-foreground">
                          Requested on {new Date(assignment.assignedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(assignment.status)}
                        <Clock className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages" className="space-y-4 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Messages</CardTitle>
                <CardDescription>
                  Communication with your lawyers
                </CardDescription>
              </CardHeader>
              <CardContent>
                {messages.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    No messages yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {messages.slice(0, 5).map((message: Message) => (
                      <div key={message.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-sm">{message.subject}</p>
                          <Badge variant={message.isRead ? "outline" : "default"}>
                            {message.isRead ? "Read" : "Unread"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {message.message.substring(0, 100)}...
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(message.sentAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {selectedLawyer && (
              <Card>
                <CardHeader>
                  <CardTitle>Send Message</CardTitle>
                  <CardDescription>
                    Message {selectedLawyer.firstName} {selectedLawyer.lastName}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={messageSubject}
                      onChange={(e) => setMessageSubject(e.target.value)}
                      placeholder="Enter message subject"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      placeholder="Enter your message"
                      rows={4}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSendMessage}
                      disabled={sendMessageMutation.isPending || !messageSubject || !messageContent}
                    >
                      Send Message
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedLawyer(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}