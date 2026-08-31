import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  FileText, 
  Users, 
  Folder, 
  Home, 
  Plus, 
  Upload, 
  Edit, 
  FileSignature,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Shield,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Send,
  CreditCard,
  BarChart3,
  Building,
  Banknote
} from "lucide-react";
import { Link } from "wouter";
import AssignedLawyers from "@/components/dashboard/assigned-lawyers";

export default function Dashboard() {
  const { user } = useAuth();
  
  // Handle lawyer dashboard routing
  if (user?.userRole === "lawyer") {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-4 py-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-light text-gray-900">Lawyer Portal</h1>
            <p className="text-gray-600 mt-1">Manage your client cases and legal matters</p>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-10 w-10 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Assigned Cases</h3>
                <p className="text-sm text-gray-600 mb-4">View and manage your client cases</p>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  View Cases
                </Button>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-10 w-10 text-green-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Client Messages</h3>
                <p className="text-sm text-gray-600 mb-4">Communicate with assigned clients</p>
                <Button variant="outline" className="w-full border-green-200 text-green-600 hover:bg-green-50">
                  Messages
                </Button>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-purple-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Case Management</h3>
                <p className="text-sm text-gray-600 mb-4">Track case progress and deadlines</p>
                <Button variant="outline" className="w-full border-purple-200 text-purple-600 hover:bg-purple-50">
                  Manage
                </Button>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Folder className="h-10 w-10 text-yellow-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Document Review</h3>
                <p className="text-sm text-gray-600 mb-4">Review client documents and files</p>
                <Button variant="outline" className="w-full border-yellow-200 text-yellow-600 hover:bg-yellow-50">
                  Review
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Use lazy loading and caching for better performance
  const { data: beneficiaries = [] } = useQuery<any>({
    queryKey: ["/api/beneficiaries"],
    staleTime: 60000, // Cache for 1 minute
  });

  const { data: properties = [] } = useQuery<any>({
    queryKey: ["/api/properties"],
    staleTime: 60000,
  });

  const { data: documents = [] } = useQuery<any>({
    queryKey: ["/api/documents"],
    staleTime: 60000,
  });

  const { data: willInstructions } = useQuery<any>({
    queryKey: ["/api/will-instructions"],
    staleTime: 60000,
  });

  const { data: notifications = [] } = useQuery<any>({
    queryKey: ["/api/notifications"],
    staleTime: 30000, // Cache notifications for 30 seconds
  });

  const { data: estateSummary } = useQuery<any>({
    queryKey: ["/api/analytics/estate-summary"],
    staleTime: 120000, // Cache estate summary for 2 minutes
  });

  const recentActivities = (notifications as any[]).slice(0, 3);
  const willStatus = willInstructions ? ((willInstructions as any).isSigned ? "Signed" : "Draft") : "Not Started";
  
  // Calculate completion percentage
  const completionPercentage = (estateSummary as any)?.completionPercentage || 0;
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Get status badge color
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Signed": return "default";
      case "Draft": return "secondary";
      default: return "destructive";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* PayPal-style Header */}
      <div className="bg-white border-b border-gray-200 px-3 sm:px-4 py-4 sm:py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
            <div>
              <h1 className="text-xl sm:text-2xl font-light text-gray-900">Welcome back, {(user as any)?.firstName || "User"}</h1>
              <p className="text-gray-600 mt-1 text-sm sm:text-base">Here's what's happening with your estate plan</p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
              <Link href="/reports">
                <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50" data-testid="button-view-reports">
                  <Eye className="h-4 w-4 mr-2" />
                  View Reports
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700" data-testid="button-add-new">
                    <Plus className="h-4 w-4 mr-2" />
                    Add New
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/beneficiaries" className="w-full flex items-center">
                      <Users className="h-4 w-4 mr-2" />
                      Add Beneficiary
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/properties" className="w-full flex items-center">
                      <Building className="h-4 w-4 mr-2" />
                      Add Property
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/documents" className="w-full flex items-center">
                      <FileText className="h-4 w-4 mr-2" />
                      Upload Document
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/bank-accounts" className="w-full flex items-center">
                      <Banknote className="h-4 w-4 mr-2" />
                      Connect Bank Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/emergency-contacts" className="w-full flex items-center">
                      <Shield className="h-4 w-4 mr-2" />
                      Add Emergency Contact
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {/* PayPal-style Balance Card */}
        <Card className="mb-6 sm:mb-8 bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0 shadow-lg">
          <CardContent className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
              <div className="flex-1">
                <p className="text-blue-100 text-xs sm:text-sm mb-2">Total Estate Value</p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light mb-3 sm:mb-4">
                  {formatCurrency((estateSummary as any)?.totalPropertyValue || 0)}
                </h2>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                  <div className="bg-white/20 rounded-full px-3 py-1">
                    <span className="text-xs sm:text-sm font-medium">{completionPercentage}% Complete</span>
                  </div>
                  <div className="bg-white/20 rounded-full px-3 py-1">
                    <span className="text-xs sm:text-sm font-medium">{(properties as any[]).length} Properties</span>
                  </div>
                </div>
              </div>
              <div className="flex sm:flex-col items-start sm:items-end gap-3 sm:gap-3">
                <Badge variant="secondary" className="bg-white/20 text-white border-0">
                  {willStatus}
                </Badge>
                <Link href="/will-instructions" className="w-full sm:w-auto">
                  <Button variant="secondary" size="sm" className="bg-white text-blue-600 hover:bg-gray-100 w-full sm:w-auto" data-testid="button-manage-will">
                    <FileSignature className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Manage Will
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PayPal-style Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
            <CardContent className="p-4 sm:p-6 text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Send className="h-6 w-6 sm:h-8 sm:w-8 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2">Send Assets</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">Transfer properties to beneficiaries</p>
              <Link href="/beneficiaries">
                <Button className="w-full bg-blue-600 hover:bg-blue-700" size="sm" data-testid="button-send-assets">
                  Send Now
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
            <CardContent className="p-4 sm:p-6 text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <CreditCard className="h-6 w-6 sm:h-8 sm:w-8 text-green-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2">Request Documents</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">Get important paperwork</p>
              <Link href="/documents">
                <Button variant="outline" className="w-full border-green-200 text-green-600 hover:bg-green-50" size="sm" data-testid="button-request-docs">
                  Request
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
            <CardContent className="p-4 sm:p-6 text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-purple-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2">View Analytics</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">Track your estate progress</p>
              <Button variant="outline" className="w-full border-purple-200 text-purple-600 hover:bg-purple-50" size="sm" data-testid="button-analytics">
                Analyze
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
            <CardContent className="p-4 sm:p-6 text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2">Security Center</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">Manage account security</p>
              <Link href="/settings">
                <Button variant="outline" className="w-full border-yellow-200 text-yellow-600 hover:bg-yellow-50" size="sm" data-testid="button-security">
                  Secure
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* PayPal-style Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Will Status</p>
                  <p className="text-2xl sm:text-3xl font-light text-gray-900 mt-1" data-testid="text-will-status">{willStatus}</p>
                  {(willInstructions as any)?.signedAt && (
                    <p className="text-xs text-gray-500 mt-2">
                      Signed {new Date((willInstructions as any).signedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <FileText className="h-8 w-8 sm:h-10 sm:w-10 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Beneficiaries</p>
                  <p className="text-2xl sm:text-3xl font-light text-gray-900 mt-1" data-testid="text-beneficiaries-count">{(beneficiaries as any[]).length}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {(beneficiaries as any[]).reduce((sum: number, b: any) => sum + (b.percentage || 0), 0)}% allocated
                  </p>
                </div>
                <Users className="h-8 w-8 sm:h-10 sm:w-10 text-green-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Documents</p>
                  <p className="text-2xl sm:text-3xl font-light text-gray-900 mt-1" data-testid="text-documents-count">{(documents as any[]).length}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {Math.round((documents as any[]).reduce((sum: number, d: any) => sum + d.fileSize, 0) / 1024 / 1024 * 100) / 100} MB total
                  </p>
                </div>
                <Folder className="h-8 w-8 sm:h-10 sm:w-10 text-yellow-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Properties</p>
                  <p className="text-2xl sm:text-3xl font-light text-gray-900 mt-1" data-testid="text-properties-count">{(properties as any[]).length}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {formatCurrency((estateSummary as any)?.totalPropertyValue || 0)}
                  </p>
                </div>
                <Home className="h-8 w-8 sm:h-10 sm:w-10 text-purple-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* PayPal-style Transaction History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Recent Activity */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-gray-50 p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Your latest estate planning updates</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {(recentActivities as any[]).length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {(recentActivities as any[]).map((activity: any, index: number) => (
                    <div key={activity.id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors duration-150">
                      <div className="flex items-start space-x-3 sm:space-x-4">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Clock className="h-5 w-5 sm:h-7 sm:w-7 text-blue-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs sm:text-sm font-medium text-gray-900">{activity.title}</h4>
                          <p className="text-xs sm:text-sm text-gray-600 mt-1">{activity.message}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(activity.createdAt!).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 sm:py-12 px-4">
                  <Clock className="h-12 w-12 sm:h-14 sm:w-14 text-gray-600 mx-auto mb-4" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                  <p className="text-sm sm:text-base text-gray-500">No recent activity</p>
                </div>
              )}
              <div className="border-t border-gray-100 p-3 sm:p-4">
                <Link href="/notifications">
                  <Button variant="ghost" className="w-full text-blue-600 hover:bg-blue-50" size="sm" data-testid="button-view-activity">
                    View All Activity
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Progress Summary */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-gray-50 p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg font-semibold text-gray-900">Estate Planning Progress</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Complete your estate setup</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="mb-4 sm:mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm font-medium text-gray-600">Overall Progress</span>
                  <span className="text-xl sm:text-2xl font-light text-gray-900" data-testid="text-completion-percentage">{completionPercentage}%</span>
                </div>
                <Progress value={completionPercentage} className="h-2" />
              </div>
              
              <div className="space-y-3 sm:space-y-4">
                {(beneficiaries as any[]).length === 0 && (
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-red-50 rounded-lg border border-red-100 gap-2">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                      <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                      <span className="text-xs sm:text-sm font-medium text-red-800 truncate">Add beneficiaries</span>
                    </div>
                    <Link href="/beneficiaries">
                      <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white flex-shrink-0" data-testid="button-add-beneficiaries">Add</Button>
                    </Link>
                  </div>
                )}
                
                {(properties as any[]).length === 0 && (
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-yellow-50 rounded-lg border border-yellow-100 gap-2">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full flex-shrink-0"></div>
                      <span className="text-xs sm:text-sm font-medium text-yellow-800 truncate">Add properties</span>
                    </div>
                    <Link href="/properties">
                      <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700 text-white flex-shrink-0" data-testid="button-add-properties">Add</Button>
                    </Link>
                  </div>
                )}
                
                {!(willInstructions as any)?.content && (
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-100 gap-2">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                      <span className="text-xs sm:text-sm font-medium text-blue-800 truncate">Create will instructions</span>
                    </div>
                    <Link href="/will-instructions">
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white flex-shrink-0" data-testid="button-create-will">Create</Button>
                    </Link>
                  </div>
                )}
                
                {(willInstructions as any)?.content && !(willInstructions as any)?.isSigned && (
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-purple-50 rounded-lg border border-purple-100 gap-2">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                      <div className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0"></div>
                      <span className="text-xs sm:text-sm font-medium text-purple-800 truncate">Sign your will</span>
                    </div>
                    <Link href="/digital-signature">
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white flex-shrink-0" data-testid="button-sign-will">Sign</Button>
                    </Link>
                  </div>
                )}

                {completionPercentage === 100 && (
                  <div className="text-center py-4 sm:py-6">
                    <CheckCircle2 className="h-14 w-14 sm:h-18 sm:w-18 text-green-700 mx-auto mb-3 sm:mb-4" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                    <p className="text-base sm:text-lg font-medium text-green-700">Estate Plan Complete!</p>
                    <p className="text-xs sm:text-sm text-gray-600">All required tasks have been finished</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Assigned Lawyers */}
        <div className="mt-6 sm:mt-8">
          <AssignedLawyers />
        </div>
      </div>
    </div>
  );
}
