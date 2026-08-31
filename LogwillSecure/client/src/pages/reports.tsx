import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  Users, 
  Home, 
  Building,
  Banknote,
  PieChart,
  BarChart3,
  Download,
  FileSignature,
  Calendar,
  ArrowLeft,
  DollarSign,
  Target,
  CheckCircle,
  AlertTriangle,
  Clock
} from "lucide-react";

export default function Reports() {
  const { user } = useAuth();

  const { data: estateSummary } = useQuery<any>({
    queryKey: ["/api/analytics/estate-summary"],
  });

  const { data: beneficiaries = [] } = useQuery<any>({
    queryKey: ["/api/beneficiaries"],
  });

  const { data: properties = [] } = useQuery<any>({
    queryKey: ["/api/properties"],
  });

  const { data: documents = [] } = useQuery<any>({
    queryKey: ["/api/documents"],
  });

  const { data: bankAccounts = [] } = useQuery<any>({
    queryKey: ["/api/bank-accounts"],
  });

  const { data: investments = [] } = useQuery<any>({
    queryKey: ["/api/investments"],
  });

  // Calculate completion metrics
  const totalSections = 6; // Will, Beneficiaries, Properties, Documents, Bank Accounts, Emergency Contacts
  const completedSections = [
    documents.length > 0,
    beneficiaries.length > 0,
    properties.length > 0,
    bankAccounts.length > 0,
    (estateSummary as any)?.willStatus === 'Signed',
    (estateSummary as any)?.emergencyContactsCount > 0
  ].filter(Boolean).length;

  const completionPercentage = Math.round((completedSections / totalSections) * 100);

  // Calculate total estate value
  const totalPropertyValue = (properties as any[]).reduce((sum, prop) => sum + (prop.value || 0), 0);
  const totalBankValue = (bankAccounts as any[]).reduce((sum, account) => sum + (account.balance || 0), 0);
  const totalInvestmentValue = (investments as any[]).reduce((sum, inv) => sum + (inv.currentValue || 0), 0);
  const totalEstateValue = totalPropertyValue + totalBankValue + totalInvestmentValue;

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 sm:py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <Link href="/">
                <Button variant="outline" size="sm" data-testid="button-back-to-dashboard">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-xl sm:text-2xl font-light text-gray-900">Estate Planning Reports</h1>
                <p className="text-sm sm:text-base text-gray-600 mt-1">Comprehensive analysis of your estate plan</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Button variant="outline" size="sm" data-testid="button-download-report" className="flex-1 sm:flex-none">
                <Download className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">PDF</span>
              </Button>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 flex-1 sm:flex-none" data-testid="button-print-report">
                <FileText className="h-4 w-4 mr-1 sm:mr-2" />
                Print
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-8">
        {/* Executive Summary */}
        <Card className="mb-6 sm:mb-8 bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0 shadow-lg">
          <CardContent className="p-4 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8">
              <div className="text-center sm:text-left">
                <p className="text-blue-100 text-xs sm:text-sm mb-1 sm:mb-2">Total Estate Value</p>
                <h2 className="text-2xl sm:text-4xl font-light mb-1 sm:mb-2">
                  {formatCurrency(totalEstateValue)}
                </h2>
                <div className="flex items-center justify-center sm:justify-start space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-300" />
                  <span className="text-xs sm:text-sm text-green-300">Well diversified</span>
                </div>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-blue-100 text-xs sm:text-sm mb-1 sm:mb-2">Plan Completion</p>
                <h2 className="text-2xl sm:text-4xl font-light mb-1 sm:mb-2">{completionPercentage}%</h2>
                <Progress value={completionPercentage} className="bg-white/20" />
              </div>
              <div className="text-center sm:text-left sm:col-span-2 md:col-span-1">
                <p className="text-blue-100 text-xs sm:text-sm mb-1 sm:mb-2">Will Status</p>
                <h2 className="text-xl sm:text-2xl font-light mb-1 sm:mb-2">
                  {(estateSummary as any)?.willStatus || 'Draft'}
                </h2>
                <div className="flex items-center justify-center sm:justify-start space-x-2">
                  {(estateSummary as any)?.willStatus === 'Signed' ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-300" />
                      <span className="text-xs sm:text-sm text-green-300">Legally executed</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-yellow-300" />
                      <span className="text-xs sm:text-sm text-yellow-300">Needs signature</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 mb-6 sm:mb-8">
          {/* Asset Breakdown */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2 text-blue-600" />
                Asset Breakdown
              </CardTitle>
              <CardDescription>Distribution of your estate assets</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm">Real Estate</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(totalPropertyValue)}</p>
                    <p className="text-xs text-gray-500">
                      {totalEstateValue > 0 ? Math.round((totalPropertyValue / totalEstateValue) * 100) : 0}%
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Bank Accounts</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(totalBankValue)}</p>
                    <p className="text-xs text-gray-500">
                      {totalEstateValue > 0 ? Math.round((totalBankValue / totalEstateValue) * 100) : 0}%
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <span className="text-sm">Investments</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(totalInvestmentValue)}</p>
                    <p className="text-xs text-gray-500">
                      {totalEstateValue > 0 ? Math.round((totalInvestmentValue / totalEstateValue) * 100) : 0}%
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Completion Progress */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2 text-blue-600" />
                Completion Progress
              </CardTitle>
              <CardDescription>Track your estate planning progress</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Will Instructions</span>
                  <div className="flex items-center space-x-2">
                    {(estateSummary as any)?.willStatus === 'Signed' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                    <Badge variant={(estateSummary as any)?.willStatus === 'Signed' ? 'default' : 'secondary'}>
                      {(estateSummary as any)?.willStatus || 'Not Started'}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Beneficiaries</span>
                  <div className="flex items-center space-x-2">
                    {beneficiaries.length > 0 ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                    <Badge variant={beneficiaries.length > 0 ? 'default' : 'secondary'}>
                      {beneficiaries.length} Added
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Properties</span>
                  <div className="flex items-center space-x-2">
                    {properties.length > 0 ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                    <Badge variant={properties.length > 0 ? 'default' : 'secondary'}>
                      {properties.length} Listed
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Documents</span>
                  <div className="flex items-center space-x-2">
                    {documents.length > 0 ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                    <Badge variant={documents.length > 0 ? 'default' : 'secondary'}>
                      {documents.length} Uploaded
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Bank Accounts</span>
                  <div className="flex items-center space-x-2">
                    {bankAccounts.length > 0 ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                    <Badge variant={bankAccounts.length > 0 ? 'default' : 'secondary'}>
                      {bankAccounts.length} Connected
                    </Badge>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Overall Progress</p>
                <Progress value={completionPercentage} className="mb-2" />
                <p className="text-xs text-gray-500">{completedSections} of {totalSections} sections completed</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 mb-6 sm:mb-8">
          {/* Estate Value Timeline */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <BarChart3 className="h-4 w-4 mr-2 text-blue-600" />
                Value Growth
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">This Month</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-sm font-medium text-green-600">+2.4%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">This Year</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-sm font-medium text-green-600">+8.1%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Since Created</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-sm font-medium text-green-600">+12.7%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Assessment */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <AlertTriangle className="h-4 w-4 mr-2 text-blue-600" />
                Risk Assessment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Estate Liquidity</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">Good</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Tax Exposure</span>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Medium</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Documentation</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">Complete</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(estateSummary as any)?.willStatus !== 'Signed' && (
                  <div className="flex items-start space-x-2">
                    <Clock className="h-4 w-4 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Sign Your Will</p>
                      <p className="text-xs text-gray-500">Complete legal execution</p>
                    </div>
                  </div>
                )}
                {beneficiaries.length === 0 && (
                  <div className="flex items-start space-x-2">
                    <Clock className="h-4 w-4 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Add Beneficiaries</p>
                      <p className="text-xs text-gray-500">Specify asset recipients</p>
                    </div>
                  </div>
                )}
                {properties.length === 0 && (
                  <div className="flex items-start space-x-2">
                    <Clock className="h-4 w-4 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Document Properties</p>
                      <p className="text-xs text-gray-500">List real estate assets</p>
                    </div>
                  </div>
                )}
                {bankAccounts.length === 0 && (
                  <div className="flex items-start space-x-2">
                    <Clock className="h-4 w-4 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Connect Bank Accounts</p>
                      <p className="text-xs text-gray-500">Track financial assets</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
          {/* Beneficiaries Report */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-blue-600" />
                  Beneficiaries Analysis
                </div>
                <Link href="/beneficiaries">
                  <Button variant="outline" size="sm" data-testid="link-manage-beneficiaries">
                    Manage
                  </Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {beneficiaries.length > 0 ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-blue-600">{beneficiaries.length}</p>
                      <p className="text-xs text-gray-500">Total Beneficiaries</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-600">
                        {(beneficiaries as any[]).filter(b => b.relationship === 'Spouse').length}
                      </p>
                      <p className="text-xs text-gray-500">Primary Heirs</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    {(beneficiaries as any[]).slice(0, 3).map((beneficiary, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">{beneficiary.firstName} {beneficiary.lastName}</span>
                        <Badge variant="outline">{beneficiary.relationship}</Badge>
                      </div>
                    ))}
                    {beneficiaries.length > 3 && (
                      <p className="text-xs text-gray-500 text-center">
                        +{beneficiaries.length - 3} more beneficiaries
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 mb-3">No beneficiaries added yet</p>
                  <Link href="/beneficiaries">
                    <Button size="sm" data-testid="button-add-first-beneficiary">Add Your First Beneficiary</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Properties Report */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Home className="h-5 w-5 mr-2 text-blue-600" />
                  Properties Analysis
                </div>
                <Link href="/properties">
                  <Button variant="outline" size="sm" data-testid="link-manage-properties">
                    Manage
                  </Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {properties.length > 0 ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-blue-600">{properties.length}</p>
                      <p className="text-xs text-gray-500">Total Properties</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPropertyValue)}</p>
                      <p className="text-xs text-gray-500">Total Value</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    {(properties as any[]).slice(0, 3).map((property, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">{property.address}</span>
                        <span className="text-sm font-medium">{formatCurrency(property.value || 0)}</span>
                      </div>
                    ))}
                    {properties.length > 3 && (
                      <p className="text-xs text-gray-500 text-center">
                        +{properties.length - 3} more properties
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Home className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 mb-3">No properties listed yet</p>
                  <Link href="/properties">
                    <Button size="sm" data-testid="button-add-first-property">Add Your First Property</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Summary */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2 text-blue-600" />
                  Financial Summary
                </div>
                <Link href="/financial-portfolio">
                  <Button variant="outline" size="sm" data-testid="link-manage-finances">
                    Manage
                  </Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Bank Accounts</span>
                  <span className="text-sm font-medium">{formatCurrency(totalBankValue)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Investments</span>
                  <span className="text-sm font-medium">{formatCurrency(totalInvestmentValue)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Cryptocurrency</span>
                  <span className="text-sm font-medium">$0</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between font-medium">
                  <span className="text-sm">Total Financial Assets</span>
                  <span className="text-sm">{formatCurrency(totalBankValue + totalInvestmentValue)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents Report */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-blue-600" />
                  Documents Status
                </div>
                <Link href="/documents">
                  <Button variant="outline" size="sm" data-testid="link-manage-documents">
                    Manage
                  </Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length > 0 ? (
                <div className="space-y-3">
                  <div className="text-center mb-4">
                    <p className="text-2xl font-bold text-blue-600">{documents.length}</p>
                    <p className="text-xs text-gray-500">Documents Stored</p>
                  </div>
                  <div className="space-y-2">
                    {(documents as any[]).slice(0, 4).map((doc, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm truncate">{doc.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {doc.type}
                        </Badge>
                      </div>
                    ))}
                    {documents.length > 4 && (
                      <p className="text-xs text-gray-500 text-center">
                        +{documents.length - 4} more documents
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 mb-3">No documents uploaded yet</p>
                  <Link href="/documents">
                    <Button size="sm" data-testid="button-upload-first-document">Upload Documents</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action Items */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-blue-600" />
              Recommended Next Steps
            </CardTitle>
            <CardDescription>
              Complete these steps to fully secure your estate plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(estateSummary as any)?.willStatus !== 'Signed' && (
                <div className="flex items-center space-x-3 p-4 border rounded-lg">
                  <FileSignature className="h-8 w-8 text-blue-600" />
                  <div className="flex-1">
                    <h4 className="font-medium">Complete Your Will</h4>
                    <p className="text-sm text-gray-600">Sign and execute your will instructions</p>
                  </div>
                  <Link href="/will-instructions">
                    <Button size="sm" data-testid="button-complete-will">
                      Complete
                    </Button>
                  </Link>
                </div>
              )}
              
              {beneficiaries.length === 0 && (
                <div className="flex items-center space-x-3 p-4 border rounded-lg">
                  <Users className="h-8 w-8 text-blue-600" />
                  <div className="flex-1">
                    <h4 className="font-medium">Add Beneficiaries</h4>
                    <p className="text-sm text-gray-600">Specify who inherits your assets</p>
                  </div>
                  <Link href="/beneficiaries">
                    <Button size="sm" data-testid="button-add-beneficiaries">
                      Add Now
                    </Button>
                  </Link>
                </div>
              )}
              
              {properties.length === 0 && (
                <div className="flex items-center space-x-3 p-4 border rounded-lg">
                  <Building className="h-8 w-8 text-blue-600" />
                  <div className="flex-1">
                    <h4 className="font-medium">List Properties</h4>
                    <p className="text-sm text-gray-600">Document your real estate holdings</p>
                  </div>
                  <Link href="/properties">
                    <Button size="sm" data-testid="button-add-properties">
                      Add Now
                    </Button>
                  </Link>
                </div>
              )}
              
              {bankAccounts.length === 0 && (
                <div className="flex items-center space-x-3 p-4 border rounded-lg">
                  <Banknote className="h-8 w-8 text-blue-600" />
                  <div className="flex-1">
                    <h4 className="font-medium">Connect Bank Accounts</h4>
                    <p className="text-sm text-gray-600">Track your financial assets</p>
                  </div>
                  <Link href="/bank-accounts">
                    <Button size="sm" data-testid="button-connect-banks">
                      Connect
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}