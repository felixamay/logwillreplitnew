import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, MailOpen, Clock, Check, Reply, Send } from "lucide-react";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

interface ReceivedMessage {
  id: number;
  subject: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  senderUsername: string;
  senderFirstName: string | null;
  senderLastName: string | null;
}

export default function UserMessages() {
  const { toast } = useToast();
  const [selectedMessage, setSelectedMessage] = useState<ReceivedMessage | null>(null);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replySubject, setReplySubject] = useState("");
  const [replyMessage, setReplyMessage] = useState("");

  const { data: messages, isLoading } = useQuery<ReceivedMessage[]>({
    queryKey: ["/api/messages/inbox"],
  });

  const { data: unreadCountData } = useQuery<{ count: number }>({
    queryKey: ["/api/admin-messages/unread-count"],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (messageId: number) => {
      return apiRequest(`/api/messages/${messageId}/mark-read`, "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages/inbox"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin-messages/unread-count"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark message as read",
        variant: "destructive",
      });
    },
  });

  const replyMutation = useMutation({
    mutationFn: async (data: { subject: string; message: string; originalMessageId?: number }) => {
      return apiRequest("/api/messages/reply", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Reply Sent",
        description: "Your reply has been sent to the admin.",
      });
      setShowReplyForm(false);
      setReplySubject("");
      setReplyMessage("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send reply",
        variant: "destructive",
      });
    },
  });

  const handleReply = (originalMessage: ReceivedMessage) => {
    setReplySubject(`Re: ${originalMessage.subject}`);
    setReplyMessage("");
    setShowReplyForm(true);
  };

  const handleSendReply = () => {
    if (!replySubject.trim() || !replyMessage.trim()) {
      toast({
        title: "Error",
        description: "Please fill in both subject and message",
        variant: "destructive",
      });
      return;
    }
    replyMutation.mutate({
      subject: replySubject,
      message: replyMessage,
      originalMessageId: selectedMessage?.id,
    });
  };

  const handleOpenMessage = (message: ReceivedMessage) => {
    setSelectedMessage(message);
    if (!message.isRead) {
      markAsReadMutation.mutate(message.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const unreadCount = unreadCountData?.count || 0;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Mail className="h-8 w-8" />
          Messages
        </h1>
        <p className="text-muted-foreground mt-1">
          Messages from administration
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{messages?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {unreadCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Read</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {(messages?.length || 0) - unreadCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Messages List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Messages</CardTitle>
          <CardDescription>
            Click on a message to read it
          </CardDescription>
        </CardHeader>
        <CardContent>
          {messages && messages.length > 0 ? (
            <div className="space-y-3">
              {messages.map((message) => (
                <Dialog key={message.id}>
                  <DialogTrigger asChild>
                    <div
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        message.isRead
                          ? "hover:bg-accent/50"
                          : "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 hover:bg-blue-100 dark:hover:bg-blue-950/30"
                      }`}
                      onClick={() => handleOpenMessage(message)}
                      data-testid={`message-${message.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {message.isRead ? (
                              <MailOpen className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <Mail className="h-4 w-4 text-blue-600" />
                            )}
                            <h3 className={`font-semibold ${!message.isRead ? "text-blue-600" : ""}`} data-testid={`text-subject-${message.id}`}>
                              {message.subject}
                            </h3>
                            {!message.isRead && (
                              <Badge variant="default" className="bg-blue-600">
                                New
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            From: <span className="font-medium">{message.senderUsername}</span>
                            {message.senderFirstName && message.senderLastName && (
                              <span className="ml-2">
                                ({message.senderFirstName} {message.senderLastName})
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          <div>{format(new Date(message.createdAt), "MMM d, yyyy")}</div>
                          <div className="text-xs">{format(new Date(message.createdAt), "h:mm a")}</div>
                        </div>
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        {message.isRead ? (
                          <Check className="h-5 w-5 text-green-600" />
                        ) : (
                          <Clock className="h-5 w-5 text-orange-600" />
                        )}
                        {message.subject}
                      </DialogTitle>
                      <DialogDescription>
                        <div className="flex items-center gap-4 mt-2">
                          <span>
                            From: <strong>{message.senderUsername}</strong>
                          </span>
                          <span className="text-xs">
                            {format(new Date(message.createdAt), "PPp")}
                          </span>
                        </div>
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <div className="p-4 bg-muted/50 rounded-md">
                        <p className="whitespace-pre-wrap" data-testid={`text-message-body-${message.id}`}>
                          {message.message}
                        </p>
                      </div>
                    </div>
                    {message.readAt && (
                      <div className="text-xs text-muted-foreground mb-4">
                        Read on {format(new Date(message.readAt), "PPp")}
                      </div>
                    )}
                    
                    {!showReplyForm ? (
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => handleReply(message)}
                          className="flex items-center gap-2"
                        >
                          <Reply className="h-4 w-4" />
                          Reply to Admin
                        </Button>
                      </DialogFooter>
                    ) : (
                      <div className="space-y-4 border-t pt-4">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Reply className="h-4 w-4" />
                          Reply to Message
                        </h4>
                        <div className="space-y-2">
                          <Label htmlFor="reply-subject">Subject</Label>
                          <Input
                            id="reply-subject"
                            value={replySubject}
                            onChange={(e) => setReplySubject(e.target.value)}
                            placeholder="Subject"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reply-message">Message</Label>
                          <Textarea
                            id="reply-message"
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                            placeholder="Type your reply here..."
                            rows={4}
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="outline"
                            onClick={() => setShowReplyForm(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleSendReply}
                            disabled={replyMutation.isPending}
                            className="flex items-center gap-2"
                          >
                            {replyMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                            Send Reply
                          </Button>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No messages yet</p>
              <p className="text-sm mt-2">You'll see messages from the admin here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
