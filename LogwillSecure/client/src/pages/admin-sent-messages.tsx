import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Mail, ArrowLeft, Check, Clock } from "lucide-react";
import { format } from "date-fns";

interface SentMessage {
  id: number;
  recipientId: string;
  subject: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  recipientUsername: string;
  recipientEmail: string;
  recipientFirstName: string | null;
  recipientLastName: string | null;
}

export default function AdminSentMessages() {
  const [, navigate] = useLocation();

  const { data: messages, isLoading } = useQuery<SentMessage[]>({
    queryKey: ["/api/admin/sent-messages"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" onClick={() => navigate("/admin/user-management")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Mail className="h-8 w-8" />
            Sent Messages
          </h1>
          <p className="text-muted-foreground mt-1">
            View all messages sent to users
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{messages?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Read</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {messages?.filter((m) => m.isRead).length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {messages?.filter((m) => !m.isRead).length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Messages List */}
      <Card>
        <CardHeader>
          <CardTitle>All Sent Messages</CardTitle>
          <CardDescription>
            Messages sent to users, sorted by date
          </CardDescription>
        </CardHeader>
        <CardContent>
          {messages && messages.length > 0 ? (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                  data-testid={`message-card-${message.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold" data-testid={`text-subject-${message.id}`}>
                          {message.subject}
                        </h3>
                        {message.isRead ? (
                          <Badge variant="default" className="bg-green-600">
                            <Check className="h-3 w-3 mr-1" />
                            Read
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />
                            Unread
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        To: <span className="font-medium">{message.recipientUsername}</span>
                        {message.recipientFirstName && message.recipientLastName && (
                          <span className="ml-2">
                            ({message.recipientFirstName} {message.recipientLastName})
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div>Sent: {format(new Date(message.createdAt), "PPp")}</div>
                      {message.readAt && (
                        <div className="text-green-600">
                          Read: {format(new Date(message.readAt), "PPp")}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-muted/50 rounded-md">
                    <p className="text-sm whitespace-pre-wrap" data-testid={`text-message-${message.id}`}>
                      {message.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No messages sent yet</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => navigate("/admin/user-management")}
                data-testid="button-send-first-message"
              >
                Send Your First Message
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
