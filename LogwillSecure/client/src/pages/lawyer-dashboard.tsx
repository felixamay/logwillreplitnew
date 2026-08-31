import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  MessageSquare, 
  Users, 
  FileText, 
  Calendar,
  Send,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  subscriptionPlan?: string;
  createdAt: string;
}

interface Assignment {
  id: number;
  clientId: string;
  lawyerId: string;
  status: string;
  assignedAt: string;
  notes?: string;
  client: Client;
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

export default function LawyerDashboard() {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [messageSubject, setMessageSubject] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [messageDialogOpen, setMessageDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  console.log("LAWYER DASHBOARD - Component rendered, about to make API calls");

  // Fetch lawyer's assigned cases
  const { data: assignmentsResponse, isLoading: assignmentsLoading, error: assignmentsError } = useQuery<any>({
    queryKey: ["/api/lawyer/assignments"],
    queryFn: async () => {
      console.log("FRONTEND - Making request to /api/lawyer/assignments");
      const response = await apiRequest("/api/lawyer/assignments", "GET");
      console.log("FRONTEND - Response status:", response.status);
      if (!response.ok) {
        const errorData = await response.text();
        console.error("FRONTEND - API Error:", errorData);
        throw new Error(`API Error: ${response.status} - ${errorData}`);
      }
      const data = await response.json();
      console.log("FRONTEND - Assignments data:", data);
      return data;
    },
    retry: 1,
    retryDelay: 1000,
  });
  const assignments = Array.isArray(assignmentsResponse) ? assignmentsResponse : [];

  // Fetch messages for lawyer
  const { data: messagesResponse } = useQuery<any>({
    queryKey: ["/api/messages"],
    queryFn: async () => {
      const response = await apiRequest("/api/messages?type=lawyer", "GET");
      return await response.json();
    },
  });
  const messages = Array.isArray(messagesResponse) ? messagesResponse : [];

  // Fetch unread message count
  const { data: unreadCountResponse } = useQuery<any>({
    queryKey: ["/api/messages/unread-count"],
    queryFn: async () => {
      const response = await apiRequest("/api/messages/unread-count?type=lawyer", "GET");
      return await response.json();
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });
  const unreadCount = unreadCountResponse?.count || 0;

  // Fetch pending document reviews
  const { data: documentsResponse, error: documentsError } = useQuery<any>({
    queryKey: ["/api/lawyer/documents"],
    queryFn: async () => {
      console.log("FRONTEND - Making request to /api/lawyer/documents");
      const response = await apiRequest("/api/lawyer/documents", "GET");
      console.log("FRONTEND - Documents response status:", response.status);
      if (!response.ok) {
        const errorData = await response.text();
        console.error("FRONTEND - Documents API Error:", errorData);
        throw new Error(`API Error: ${response.status} - ${errorData}`);
      }
      const data = await response.json();
      console.log("FRONTEND - Documents data:", data);
      return data;
    },
  });
  const documents = Array.isArray(documentsResponse) ? documentsResponse : [];

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { receiverId: string; subject: string; message: string }) => {
      const response = await apiRequest("/api/messages", "POST", {
        receiverId: messageData.receiverId,
        senderType: "lawyer",
        subject: messageData.subject,
        message: messageData.message,
      });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully.",
      });
      setMessageSubject("");
      setMessageContent("");
      setSelectedClient(null);
      setMessageDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send message",
        description: error.message || "Could not send your message",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!selectedClient || !messageSubject.trim() || !messageContent.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    sendMessageMutation.mutate({
      receiverId: selectedClient.id,
      subject: messageSubject,
      message: messageContent,
    });
  };

  const openMessageDialog = (client: Client) => {
    setSelectedClient(client);
    setMessageDialogOpen(true);
  };

  if (assignmentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show error states
  if (assignmentsError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <div className="text-red-600 text-lg font-semibold">Failed to load lawyer portal</div>
        <div className="text-gray-600 text-sm max-w-md text-center">
          {assignmentsError.message}
        </div>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Reload Page
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4 sm:py-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Lawyer Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your cases and communicate with clients</p>
        </div>
        <div className="flex items-center space-x-4">
          <Badge variant="secondary" className="px-3 py-1 text-xs sm:text-sm">
            <Briefcase className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            {assignments.length} Active Cases
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="cases" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-6">
          <TabsTrigger value="cases" className="text-xs sm:text-sm">
            <Users className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Assigned</span> Cases
          </TabsTrigger>
          <TabsTrigger value="messages" className="relative text-xs sm:text-sm">
            <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Client</span> Messages
            {unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="ml-1 sm:ml-2 px-1 sm:px-1.5 py-0.5 text-xs min-w-[1rem] sm:min-w-[1.25rem] h-4 sm:h-5 rounded-full"
                data-testid="badge-unread-messages"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="management" className="text-xs sm:text-sm">
            <Briefcase className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Case</span> Manage
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs sm:text-sm">
            <FileText className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Document</span> Review
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cases" className="space-y-4 sm:space-y-6 pt-6">
          {assignments.length === 0 ? (
            <Card>
              <CardContent className="py-8 sm:py-12 text-center px-4">
                <Users className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No assigned cases</h3>
                <p className="text-sm sm:text-base text-gray-600">You don't have any assigned cases yet. Cases will appear here when clients request your services.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:gap-6">
              {assignments.map((assignment: Assignment) => (
                <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3 sm:pb-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0">
                      <div className="flex-1">
                        <CardTitle className="text-base sm:text-lg flex items-center">
                          <User className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-blue-600" />
                          {assignment.client.firstName} {assignment.client.lastName}
                        </CardTitle>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mt-2 text-xs sm:text-sm text-gray-600 gap-1 sm:gap-0">
                          <div className="flex items-center">
                            <Mail className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                            <span className="truncate">{assignment.client.email}</span>
                          </div>
                          {assignment.client.phone && (
                            <div className="flex items-center">
                              <Phone className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              {assignment.client.phone}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={assignment.status === "active" ? "default" : "secondary"} className="text-xs">
                          {assignment.status === "active" ? (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          ) : (
                            <Clock className="w-3 h-3 mr-1" />
                          )}
                          {assignment.status}
                        </Badge>
                        <Button
                          size="sm"
                          onClick={() => openMessageDialog(assignment.client)}
                          data-testid={`button-message-${assignment.client.id}`}
                          className="text-xs sm:text-sm"
                        >
                          <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Assignment Date</Label>
                        <p className="text-sm text-gray-600">
                          {new Date(assignment.assignedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Plan</Label>
                        <p className="text-sm text-gray-600 capitalize">
                          {assignment.client.subscriptionPlan || "Basic"}
                        </p>
                      </div>
                      {assignment.client.address && (
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Location</Label>
                          <p className="text-sm text-gray-600 flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {assignment.client.address}
                          </p>
                        </div>
                      )}
                    </div>
                    {assignment.notes && (
                      <div className="mt-4">
                        <Label className="text-sm font-medium text-gray-700">Notes</Label>
                        <p className="text-sm text-gray-600 mt-1">{assignment.notes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="messages" className="space-y-4 sm:space-y-6 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Client Messages</h3>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="px-2 py-1" data-testid="badge-unread-summary">
                {unreadCount} unread message{unreadCount !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          
          {messages.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No messages</h3>
                <p className="text-gray-600">You don't have any messages yet. Messages from clients will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {messages.map((message: Message) => (
                <Card 
                  key={message.id} 
                  className={`transition-colors ${
                    !message.isRead 
                      ? 'border-blue-200 bg-blue-50 shadow-md' 
                      : 'hover:shadow-md'
                  }`}
                  data-testid={`card-message-${message.id}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-sm font-medium">{message.subject}</CardTitle>
                          {!message.isRead && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full" data-testid="indicator-unread"></div>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          From: {message.senderType === 'client' ? 'Client' : 'System'} • {new Date(message.sentAt).toLocaleDateString()} {new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {!message.isRead && (
                          <Badge variant="destructive" className="text-xs">New</Badge>
                        )}
                        <Button size="sm" variant="outline" data-testid={`button-reply-${message.id}`}>
                          Reply
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-800 leading-relaxed">{message.message}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Case Management Tab */}
        <TabsContent value="management" className="space-y-4 sm:space-y-6 pt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Briefcase className="w-5 h-5 mr-2" />
                Case Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assignments.length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No active cases to manage</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {assignments.map((assignment: Assignment) => (
                    <div key={assignment.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">
                          {assignment.client.firstName} {assignment.client.lastName}
                        </h3>
                        <Select defaultValue={assignment.status}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="on-hold">On Hold</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <Label className="font-medium">Assignment Date</Label>
                          <p className="text-gray-600">{new Date(assignment.assignedAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <Label className="font-medium">Client Plan</Label>
                          <p className="text-gray-600 capitalize">{assignment.client.subscriptionPlan || "Basic"}</p>
                        </div>
                        <div>
                          <Label className="font-medium">Case Priority</Label>
                          <Badge variant="secondary">Normal</Badge>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button size="sm" variant="outline">
                          <Calendar className="w-4 h-4 mr-1" />
                          Schedule
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="w-4 h-4 mr-1" />
                          View Documents
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openMessageDialog(assignment.client)}>
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Contact
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Document Review Tab */}
        <TabsContent value="documents" className="space-y-4 sm:space-y-6 pt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Document Review Queue
              </CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No documents pending review</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {documents.map((document: any) => (
                    <div key={document.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium">{document.fileName}</h3>
                          <p className="text-sm text-gray-600">
                            From: {document.client?.firstName} {document.client?.lastName}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={document.status === 'pending' ? 'secondary' : 'default'}>
                            {document.status}
                          </Badge>
                          <Button size="sm">
                            <FileText className="w-4 h-4 mr-1" />
                            Review
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <Label className="font-medium">Document Type</Label>
                          <p className="text-gray-600 capitalize">{document.type || "Estate Document"}</p>
                        </div>
                        <div>
                          <Label className="font-medium">Upload Date</Label>
                          <p className="text-gray-600">{new Date(document.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <Label className="font-medium">Priority</Label>
                          <Badge variant="outline">Normal</Badge>
                        </div>
                      </div>
                      <div className="mt-4">
                        <Label className="font-medium">Review Notes</Label>
                        <Textarea 
                          placeholder="Add your review notes..."
                          className="mt-1"
                          rows={2}
                        />
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" variant="outline">
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button size="sm" variant="outline">
                            <XCircle className="w-4 h-4 mr-1" />
                            Request Changes
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Message Dialog */}
      <Dialog open={messageDialogOpen} onOpenChange={setMessageDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Send Message</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedClient && (
              <div className="text-sm text-gray-600">
                <p>To: {selectedClient.firstName} {selectedClient.lastName}</p>
                <p>{selectedClient.email}</p>
              </div>
            )}
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="messageSubject">Subject</Label>
              <Input
                id="messageSubject"
                value={messageSubject}
                onChange={(e) => setMessageSubject(e.target.value)}
                placeholder="Enter message subject"
                data-testid="input-message-subject"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="messageContent">Message</Label>
              <Textarea
                id="messageContent"
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="Enter your message"
                rows={4}
                data-testid="textarea-message-content"
              />
            </div>
            <div className="flex space-x-2">
              <Button 
                onClick={handleSendMessage}
                disabled={sendMessageMutation.isPending}
                className="flex-1"
                data-testid="button-send-message"
              >
                {sendMessageMutation.isPending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setMessageDialogOpen(false)}
                data-testid="button-cancel-message"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}