import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Scale, 
  Phone, 
  Mail, 
  MapPin, 
  Building2,
  MessageSquare,
  FileCheck,
  Clock,
  CheckCircle
} from "lucide-react";

interface Lawyer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  firm?: string;
  state: string;
  specializations: string[];
  isVerified: boolean;
}

interface Assignment {
  id: number;
  status: string;
  assignedAt: string;
  acceptedAt?: string;
  notes?: string;
  lawyer: Lawyer;
}

export default function AssignedLawyers() {
  const { toast } = useToast();

  // Fetch user's lawyer assignments
  const { data: assignmentsResponse, isLoading } = useQuery<any>({
    queryKey: ["/api/client/assignments"],
    queryFn: async () => {
      const response = await apiRequest("/api/client/assignments", "GET");
      return await response.json();
    },
  });

  const assignments = Array.isArray(assignmentsResponse) ? assignmentsResponse : [];

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: "outline" as const, icon: Clock, text: "Pending" },
      accepted: { variant: "default" as const, icon: CheckCircle, text: "Active" },
      declined: { variant: "destructive" as const, icon: Clock, text: "Declined" },
      terminated: { variant: "secondary" as const, icon: Clock, text: "Ended" },
    };
    
    const config = variants[status as keyof typeof variants] || variants.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return `${first}${last}`.toUpperCase() || 'N/A';
  };

  const sendMessage = (lawyerId: string, lawyerName: string) => {
    // This would open a message dialog or navigate to messaging
    toast({
      title: "Message Feature",
      description: `Message feature for ${lawyerName} would open here.`,
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            Your Legal Team
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (assignments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            Your Legal Team
          </CardTitle>
          <CardDescription>
            No lawyers are currently assigned to your case
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Scale className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 mb-4">
              You don't have any assigned lawyers yet. Contact our support team to get connected with legal assistance.
            </p>
            <Link href="/contact-support">
              <Button variant="outline" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Contact Support
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="assigned-lawyers-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scale className="h-5 w-5" />
          Your Legal Team
        </CardTitle>
        <CardDescription>
          {assignments.length} lawyer{assignments.length !== 1 ? 's' : ''} assigned to assist with your estate planning
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {assignments.filter(assignment => assignment.lawyer).map((assignment: Assignment) => (
          <Card key={assignment.id} className="p-4 border-l-4 border-l-blue-500">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage 
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${assignment.lawyer.firstName}${assignment.lawyer.lastName}`} 
                    alt={`${assignment.lawyer.firstName} ${assignment.lawyer.lastName}`} 
                  />
                  <AvatarFallback>
                    {getInitials(assignment.lawyer.firstName, assignment.lawyer.lastName)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold text-lg">
                      {assignment.lawyer.firstName} {assignment.lawyer.lastName}
                    </h4>
                    {assignment.lawyer.isVerified && (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                    {getStatusBadge(assignment.status)}
                  </div>
                  
                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{assignment.lawyer.email}</span>
                    </div>
                    
                    {assignment.lawyer.firm && (
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        <span>{assignment.lawyer.firm}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{assignment.lawyer.state}</span>
                    </div>
                  </div>
                  
                  {assignment.lawyer.specializations && assignment.lawyer.specializations.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-medium text-gray-500 mb-1">Specializations:</p>
                      <div className="flex flex-wrap gap-1">
                        {assignment.lawyer.specializations.slice(0, 3).map((spec, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                        {assignment.lawyer.specializations.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{assignment.lawyer.specializations.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-3 text-xs text-gray-500">
                    <p>
                      Assigned: {new Date(assignment.assignedAt).toLocaleDateString()}
                    </p>
                    {assignment.acceptedAt && (
                      <p>
                        Accepted: {new Date(assignment.acceptedAt).toLocaleDateString()}
                      </p>
                    )}
                    {assignment.notes && (
                      <p className="mt-1 italic">"{assignment.notes}"</p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => sendMessage(assignment.lawyer.id, `${assignment.lawyer.firstName} ${assignment.lawyer.lastName}`)}
                  className="flex items-center gap-2"
                  data-testid={`message-lawyer-${assignment.lawyer.id}`}
                >
                  <MessageSquare className="h-4 w-4" />
                  Message
                </Button>
                
                {assignment.status === 'accepted' && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex items-center gap-2"
                    data-testid={`review-docs-${assignment.lawyer.id}`}
                  >
                    <FileCheck className="h-4 w-4" />
                    Review
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}