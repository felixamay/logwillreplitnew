import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  MessageCircle, 
  Send, 
  Reply, 
  User, 
  Clock, 
  CheckCircle2,
  Mail,
  MailOpen,
  Plus
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";

interface Message {
  id: number;
  senderId: string;
  receiverId: string;
  senderType: 'client' | 'lawyer';
  subject: string;
  message: string;
  isRead: boolean;
  sentAt: string;
}

interface LawyerAssignment {
  id: number;
  clientId: string;
  lawyerId: string;
  status: string;
  assignedAt: string;
  acceptedAt: string | null;
  notes: string | null;
  client?: {
    id: string;
    username: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

export default function Messages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  // Fetch messages for the client
  const { data: messagesResponse, isLoading: messagesLoading } = useQuery<any>({
    queryKey: ["/api/messages"],
    queryFn: async () => {
      const response = await apiRequest("/api/messages?type=client", "GET");
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      return await response.json();
    },
  });

  // Fetch unread message count for client
  const { data: unreadCountResponse } = useQuery<any>({
    queryKey: ["/api/messages/unread-count"],
    queryFn: async () => {
      const response = await apiRequest("/api/messages/unread-count?type=client", "GET");
      if (!response.ok) {
        throw new Error('Failed to fetch unread count');
      }
      return await response.json();
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch client's lawyer assignments to show available lawyers
  const { data: assignmentsResponse } = useQuery<any>({
    queryKey: ["/api/client/assignments"],
    queryFn: async () => {
      const response = await apiRequest("/api/client/assignments", "GET");
      if (!response.ok) {
        throw new Error('Failed to fetch assignments');
      }
      return await response.json();
    },
  });

  const messages: Message[] = Array.isArray(messagesResponse) ? messagesResponse : [];
  const assignments: LawyerAssignment[] = Array.isArray(assignmentsResponse) ? assignmentsResponse : [];
  const unreadCount = unreadCountResponse?.count || 0;

  // Send reply message mutation
  const sendReplyMutation = useMutation({
    mutationFn: async (data: { receiverId: string; subject: string; message: string; senderType: string }) => {
      const response = await apiRequest("/api/messages", "POST", data);
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Message Sent",
        description: "Your reply has been sent successfully.",
      });
      setReplySubject("");
      setReplyMessage("");
      setIsReplyDialogOpen(false);
      setSelectedMessage(null);
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message.",
        variant: "destructive",
      });
    },
  });

  // Mark message as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (messageId: number) => {
      const response = await apiRequest(`/api/messages/${messageId}/read`, "PUT");
      if (!response.ok) {
        throw new Error('Failed to mark message as read');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
  });

  const handleReply = (message: Message) => {
    setSelectedMessage(message);
    setReplySubject(`Re: ${message.subject}`);
    setReplyMessage("");
    setIsReplyDialogOpen(true);
    
    // Mark message as read when replying
    if (!message.isRead) {
      markAsReadMutation.mutate(message.id);
    }
  };

  const handleSendReply = () => {
    if (!selectedMessage || !replySubject.trim() || !replyMessage.trim()) {
      toast({
        title: "Error",
        description: "Please fill in both subject and message fields.",
        variant: "destructive",
      });
      return;
    }

    sendReplyMutation.mutate({
      receiverId: selectedMessage.senderId,
      subject: replySubject,
      message: replyMessage,
      senderType: 'client'
    });
  };

  const markMessageAsRead = (message: Message) => {
    if (!message.isRead) {
      markAsReadMutation.mutate(message.id);
    }
  };

  // Group messages by conversation (sender/receiver pairs)
  const conversations = messages.reduce((acc, message) => {
    const otherPartyId = message.senderId === (user as any)?.id ? message.receiverId : message.senderId;
    if (!acc[otherPartyId]) {
      acc[otherPartyId] = [];
    }
    acc[otherPartyId].push(message);
    return acc;
  }, {} as Record<string, Message[]>);

  if (messagesLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">Messages</h1>
            {unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="px-2 py-1 text-sm"
                data-testid="badge-unread-header"
              >
                {unreadCount} unread
              </Badge>
            )}
          </div>
          <p className="text-gray-600 mt-1">
            Communicate with your assigned lawyers and legal team
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4" />
          {unreadCount} Unread Messages
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversations List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Conversations
              </CardTitle>
              <CardDescription>
                Your active conversations with lawyers
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {Object.keys(conversations).length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No messages yet</p>
                  <p className="text-sm mt-2">
                    Messages from your assigned lawyers will appear here
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {Object.entries(conversations).map(([lawyerId, conversationMessages]) => {
                    const latestMessage = conversationMessages[0];
                    const unreadCount = conversationMessages.filter(m => !m.isRead && m.receiverId === (user as any)?.id).length;
                    
                    return (
                      <div
                        key={lawyerId}
                        className={`p-4 cursor-pointer hover:bg-gray-50 border-b transition-colors ${
                          selectedConversation === lawyerId ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                        }`}
                        onClick={() => setSelectedConversation(lawyerId)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">
                                {latestMessage.senderType === 'lawyer' ? 'Your Lawyer' : 'You'}
                              </p>
                              {unreadCount > 0 && (
                                <Badge variant="default" className="text-xs h-5">
                                  {unreadCount}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 truncate mb-1">
                          {latestMessage.subject}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(latestMessage.sentAt), { addSuffix: true })}
                        </p>
                      </div>
                    );
                  })}
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Messages View */}
        <div className="lg:col-span-2">
          {selectedConversation && conversations[selectedConversation] ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Conversation
                </CardTitle>
                <CardDescription>
                  Messages with your lawyer
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] mb-4">
                  <div className="space-y-4">
                    {conversations[selectedConversation]
                      .sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime())
                      .map((message) => (
                      <div
                        key={message.id}
                        className={`p-4 rounded-lg ${
                          message.senderId === (user as any)?.id
                            ? 'bg-blue-50 ml-12'
                            : 'bg-gray-50 mr-12'
                        }`}
                        onClick={() => markMessageAsRead(message)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              message.senderId === (user as any)?.id ? 'bg-blue-200' : 'bg-gray-200'
                            }`}>
                              <User className="w-3 h-3" />
                            </div>
                            <span className="font-medium text-sm">
                              {message.senderId === (user as any)?.id ? 'You' : 'Your Lawyer'}
                            </span>
                            {!message.isRead && message.receiverId === (user as any)?.id && (
                              <Badge variant="default" className="text-xs h-5">New</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">
                              {formatDistanceToNow(new Date(message.sentAt), { addSuffix: true })}
                            </span>
                            {message.senderId !== (user as any)?.id && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReply(message);
                                }}
                                className="text-xs h-7"
                              >
                                <Reply className="w-3 h-3 mr-1" />
                                Reply
                              </Button>
                            )}
                          </div>
                        </div>
                        <h4 className="font-medium mb-2">{message.subject}</h4>
                        <p className="text-gray-700 whitespace-pre-wrap">{message.message}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Select a Conversation</h3>
                <p className="text-gray-600 mb-6">
                  Choose a conversation from the left to view messages
                </p>
                {assignments.length > 0 && (
                  <div className="text-sm text-gray-500">
                    <p>You have {assignments.length} assigned lawyer(s)</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Reply Dialog */}
      <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Reply className="w-5 h-5" />
              Reply to Message
            </DialogTitle>
            <DialogDescription>
              Send a reply to your lawyer
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="replySubject">Subject</Label>
              <Input
                id="replySubject"
                value={replySubject}
                onChange={(e) => setReplySubject(e.target.value)}
                placeholder="Message subject"
              />
            </div>
            <div>
              <Label htmlFor="replyMessage">Message</Label>
              <Textarea
                id="replyMessage"
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Type your reply..."
                rows={6}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsReplyDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendReply}
                disabled={sendReplyMutation.isPending}
              >
                {sendReplyMutation.isPending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Send Reply
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}