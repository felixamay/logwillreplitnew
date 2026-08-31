import { useState } from "react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Link } from "wouter";
import { 
  Shield, 
  Users, 
  FileSignature, 
  Home, 
  Bell, 
  Smartphone, 
  CheckCircle, 
  Lock,
  Star,
  ArrowRight,
  Play,
  Fingerprint,
  Eye,
  Mic,
  Clock,
  DollarSign,
  FileText,
  Zap,
  Scale,
  MapPin,
  UserCheck
} from "lucide-react";

export default function Landing() {
  useDocumentTitle("Secure Digital Estate Planning", "Create legally-binding digital wills, manage beneficiaries, and protect your family's future with bank-level security.");
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  
  const handleGetStarted = () => {
    window.location.href = "/auth";
  };

  const features = [
    {
      icon: Shield,
      title: "Estate Protection",
      description: "Protect your family, assets, and final wishes. Create, organize, and manage your estate documents while keeping your important information secure.",
      link: "/estate-protection"
    },
    {
      icon: Smartphone,
      title: "Social Protect",
      description: "Protect your online presence and digital income. Support for account disputes, platform issues, and creator protection resources.",
      link: "/social-protect"
    },
    {
      icon: Scale,
      title: "Legal Network",
      description: "Connect with verified attorneys, notaries, estate professionals, and financial professionals based on your needs and location.",
      link: "/legal-network"
    },
    {
      icon: FileSignature,
      title: "Digital Will Creation",
      description: "Create and securely store your estate instructions with digital signatures and timestamp verification."
    },
    {
      icon: Users,
      title: "Beneficiary Management",
      description: "Manage beneficiaries with relationship tracking, percentage allocations, and automatic notifications."
    },
    {
      icon: Bell,
      title: "Secure Document Vault",
      description: "Store and protect all your important documents, messages, and legacy information in one secure place."
    }
  ];

  const securityFeatures = [
    {
      icon: Fingerprint,
      title: "Biometric Authentication",
      description: "Fingerprint and face recognition for ultimate security"
    },
    {
      icon: Eye,
      title: "Face Recognition",
      description: "Advanced facial recognition technology"
    },
    {
      icon: Mic,
      title: "Voice Authentication",
      description: "Secure voice verification system"
    },
    {
      icon: Lock,
      title: "End-to-End Encryption",
      description: "Bank-level encryption for all data"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Estate Planning Attorney",
      content: "Logwill has revolutionized how I help clients create comprehensive estate plans. The biometric security gives everyone peace of mind.",
      rating: 5
    },
    {
      name: "Michael Chen",
      role: "Financial Advisor",
      content: "The financial integration features are incredible. My clients can now see their complete estate value in real-time.",
      rating: 5
    },
    {
      name: "Emily Rodriguez",
      role: "Family Trust Manager",
      content: "Setting up our family's digital estate took just 15 minutes. The interface is intuitive and the security is unmatched.",
      rating: 5
    }
  ];

  const stats = [
    { number: "50K+", label: "Secure Digital Wills" },
    { number: "99.9%", label: "Security Uptime" },
    { number: "15 min", label: "Average Setup Time" },
    { number: "24/7", label: "Customer Support" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <Logo />
            <nav className="hidden md:flex items-center space-x-4 lg:space-x-6">
              <a href="#features" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Features</a>
              <a href="#security" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Security</a>
              <Link href="/estate-protection" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Estate Protection</Link>
              <Link href="/social-protect" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Social Protect</Link>
              <Link href="/legal-network" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Legal Network</Link>
              <Link href="/resources" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Resources</Link>
              <a href="#pricing" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Pricing</a>
            </nav>
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Link href="/auth">
                <Button variant="ghost" size="sm" className="text-xs sm:text-sm px-2 sm:px-4">
                  Log In
                </Button>
              </Link>
              <Link href="/auth">
                <Button variant="default" size="sm" className="text-xs sm:text-sm px-3 sm:px-6">
                  Get Started
                  <ArrowRight className="ml-1 sm:ml-2 h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center px-3 sm:px-4 py-1 sm:py-2 rounded-full bg-gray-100 text-gray-800 text-xs sm:text-sm font-medium mb-6 sm:mb-8">
              <Zap className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 text-blue-600" />
              #1 Digital Estate Management Platform
            </div>
            
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight px-2 sm:px-0">
              Protect Your Legacy.{" "}
              <span className="text-blue-600">Secure Your Digital Life.</span>
            </h1>
            
            <p className="text-base sm:text-lg lg:text-xl text-gray-600 mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed px-2 sm:px-0">
              Logwill helps individuals and families protect their assets, organize their estate, preserve their digital legacy, and access professional support when they need it most.
            </p>
            
            <div className="flex items-center justify-center mb-6 sm:mb-8 px-2 sm:px-0">
              <div className="flex items-center space-x-1">
                {[1,2,3,4,5].map((star) => (
                  <Star key={star} className="w-4 h-4 sm:w-5 sm:h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="ml-2 sm:ml-3 text-base sm:text-lg font-semibold text-gray-900">4.9</span>
              <span className="ml-1 sm:ml-2 text-sm sm:text-base text-gray-600">from 2,500+ reviews</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-12 px-4 sm:px-0">
              <Link href="/auth">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 h-12 sm:h-14"
                  data-testid="cta-start-will"
                >
                  Get Protected
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </Link>
              <Dialog open={isDemoOpen} onOpenChange={setIsDemoOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="w-full sm:w-auto text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 h-12 sm:h-14"
                    data-testid="cta-watch-demo"
                  >
                    <Play className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                    Watch Demo
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] max-h-[600px] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center">
                      <Play className="h-5 w-5 mr-2 text-blue-600" />
                      Logwill Platform Demo
                    </DialogTitle>
                    <DialogDescription>
                      See how easy it is to create a complete estate plan in minutes
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-6 mt-4">
                    {/* Demo Steps */}
                    <div className="space-y-4">
                      <div className="flex items-start space-x-4 p-4 border rounded-lg bg-blue-50">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                        <div>
                          <h3 className="font-semibold mb-1">Create Your Account</h3>
                          <p className="text-sm text-gray-600">Sign up with biometric authentication or traditional passwords</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-4 border rounded-lg">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                        <div>
                          <h3 className="font-semibold mb-1">Add Your Assets</h3>
                          <p className="text-sm text-gray-600">Document properties, bank accounts, investments, and digital assets</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-4 border rounded-lg">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                        <div>
                          <h3 className="font-semibold mb-1">Choose Beneficiaries</h3>
                          <p className="text-sm text-gray-600">Specify who inherits each asset with detailed relationship tracking</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-4 border rounded-lg">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                        <div>
                          <h3 className="font-semibold mb-1">Sign Your Will</h3>
                          <p className="text-sm text-gray-600">Digitally sign with legal timestamps and biometric verification</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-4 border rounded-lg bg-green-50">
                        <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center">
                          <CheckCircle className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold mb-1">Complete & Protected</h3>
                          <p className="text-sm text-gray-600">Your estate plan is legally binding and fully secured</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-3">Key Features Demonstrated:</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center space-x-2">
                          <Shield className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">Biometric Security</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FileSignature className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">Digital Signatures</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">Asset Tracking</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">Beneficiary Management</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 border-t">
                      <p className="text-sm text-gray-600">Ready to secure your legacy?</p>
                      <Link href="/auth">
                        <Button onClick={() => setIsDemoOpen(false)} data-testid="button-start-after-demo">
                          Start Your Estate Plan
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 max-w-2xl mx-auto px-4 sm:px-0 mt-12 sm:mt-16">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600 mb-1">{stat.number}</div>
                  <div className="text-xs sm:text-sm text-gray-600 leading-tight px-1 sm:px-0">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Legal Support Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-blue-50 via-white to-blue-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12 sm:mb-16">
              <Badge variant="secondary" className="mb-3 sm:mb-4 px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm bg-blue-100 text-blue-700 border-blue-200">
                <Scale className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 inline" />
                Professional Legal Support
              </Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 sm:mb-6 px-2 sm:px-0">
                Your Will, Backed by{" "}
                <span className="text-blue-600">Legal Professionals</span>
              </h2>
              <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed px-2 sm:px-0">
                Every Logwill user is assigned a qualified legal partner to ensure your will meets all legal requirements in your jurisdiction.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-12">
              <Card className="border-blue-100 hover:shadow-lg transition-shadow duration-300">
                <CardContent className="pt-6 text-center">
                  <div className="flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-blue-100 mx-auto mb-4">
                    <UserCheck className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Assigned Legal Partner</h3>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                    Upon signup, we assign you a qualified legal professional who specializes in estate planning in your area.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-blue-100 hover:shadow-lg transition-shadow duration-300">
                <CardContent className="pt-6 text-center">
                  <div className="flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-blue-100 mx-auto mb-4">
                    <MapPin className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Local Representation</h3>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                    We connect you with the closest legal representative to make the signing process convenient and accessible.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-blue-100 hover:shadow-lg transition-shadow duration-300">
                <CardContent className="pt-6 text-center">
                  <div className="flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-blue-100 mx-auto mb-4">
                    <FileSignature className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Legally Binding Execution</h3>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                    Sign power of attorney with our legal representative, with or without witnesses based on your state or country's laws.
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-blue-600 border-blue-700 text-white">
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-white/20">
                      <CheckCircle className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-lg sm:text-xl font-bold mb-2">Compliant with Your Local Laws</h3>
                    <p className="text-blue-50 text-sm sm:text-base leading-relaxed">
                      Our legal partners ensure your will execution meets all requirements for your jurisdiction. Whether you need two witnesses or can sign alone, we'll guide you through the exact process required in your state or country to make your will legally enforceable.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <Badge variant="secondary" className="mb-3 sm:mb-4 px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm bg-primary/10 text-primary border-primary/20">
              Complete Solution
            </Badge>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4 sm:mb-6 px-2 sm:px-0">
              <span className="block sm:inline">Everything you need for</span>{" "}
              <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent block sm:inline">
                complete estate planning
              </span>
            </h2>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto px-2 sm:px-0">
              From biometric security to financial integration, we've built the most comprehensive digital estate management platform.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 border-border/50 hover:border-primary/20">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 mb-6 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-semibold">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed mb-4">{feature.description}</p>
                  {(feature as any).link && (
                    <Link href={(feature as any).link} className="text-sm font-medium text-primary hover:underline inline-flex items-center">
                      Learn more <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <Badge variant="secondary" className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20">
                Military-Grade Security
              </Badge>
              <h2 className="text-3xl sm:text-5xl font-display font-bold text-foreground mb-6">
                Advanced biometric authentication you can{" "}
                <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  trust
                </span>
              </h2>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Your estate documents deserve the highest level of protection. Our multi-layer biometric security ensures only you can access your sensitive information.
              </p>
              
              <div className="space-y-6">
                {securityFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-4 group">
                    <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button size="lg" className="mt-8 bg-gradient-to-r from-primary to-primary/80" onClick={handleGetStarted}>
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-3xl p-8 border border-border/50">
                <div className="aspect-square bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center">
                  <div className="text-center">
                    <Shield className="h-20 w-20 text-primary mx-auto mb-4" />
                    <div className="text-2xl font-bold text-foreground mb-2">99.99%</div>
                    <div className="text-muted-foreground">Security Uptime</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Activity Check-Ins Section */}
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-br from-blue-50 via-white to-blue-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12">
            <Badge variant="secondary" className="mb-3 sm:mb-4 px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm bg-blue-100 text-blue-700 border-blue-200">
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 inline" />
              Account Safety Feature
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 sm:mb-6 px-2 sm:px-0">
              Routine Activity{" "}
              <span className="text-blue-600">Check-Ins</span>
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed px-2 sm:px-0">
              To ensure continuity and accuracy, Logwill performs periodic, non-intrusive check-ins with users.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <Card className="border-blue-100 hover:shadow-lg transition-shadow duration-300">
              <CardContent className="pt-6 text-center">
                <div className="flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-blue-100 mx-auto mb-4">
                  <Bell className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Non-Intrusive Alerts</h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  Gentle reminders confirm your account remains active and responsive without disrupting your day.
                </p>
              </CardContent>
            </Card>

            <Card className="border-blue-100 hover:shadow-lg transition-shadow duration-300">
              <CardContent className="pt-6 text-center">
                <div className="flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-blue-100 mx-auto mb-4">
                  <Clock className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Multiple Reminders</h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  Several attempts are made before any action, giving you ample time to respond at your convenience.
                </p>
              </CardContent>
            </Card>

            <Card className="border-blue-100 hover:shadow-lg transition-shadow duration-300">
              <CardContent className="pt-6 text-center">
                <div className="flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-blue-100 mx-auto mb-4">
                  <UserCheck className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">User-Defined Actions</h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  If no response after multiple attempts, Logwill proceeds with your predefined instructions and policies.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20">
              Trusted by Professionals
            </Badge>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-foreground mb-6">
              What estate planning{" "}
              <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                professionals say
              </span>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 border-border/50">
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <blockquote className="text-muted-foreground mb-6 leading-relaxed">
                    "{testimonial.content}"
                  </blockquote>
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20">
              Simple Pricing
            </Badge>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-foreground mb-6">
              Choose your{" "}
              <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                protection plan
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your estate planning needs. All plans include our core security features.
            </p>
            
            {/* Billing Period Toggle */}
            <div className="mt-8 flex justify-center">
              <div className="inline-flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setBillingPeriod("monthly")}
                  className={`px-6 py-2 rounded-md font-medium transition-all ${
                    billingPeriod === "monthly"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  data-testid="landing-button-billing-monthly"
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingPeriod("yearly")}
                  className={`px-6 py-2 rounded-md font-medium transition-all ${
                    billingPeriod === "yearly"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  data-testid="landing-button-billing-yearly"
                >
                  Yearly
                  <Badge className="ml-2 bg-green-600 text-white">Save 2 months</Badge>
                </button>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Basic Plan */}
            <Card className="relative border-primary">
              <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">Most Popular</Badge>
              <CardHeader>
                <CardTitle className="text-xl">Basic</CardTitle>
                <div className="flex items-baseline">
                  <span className="text-3xl font-bold">{billingPeriod === "monthly" ? "$3" : "$30"}</span>
                  <span className="text-muted-foreground ml-2">/{billingPeriod === "monthly" ? "month" : "year"}</span>
                </div>
                <CardDescription>Enhanced features with security and biometrics</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Up to 3 will instructions</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Up to 3 beneficiaries</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Up to 3 properties</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Up to 3 emergency contacts</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />All security features</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Biometric authentication</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />2FA protection</li>
                </ul>
                <Button className="w-full mt-6" onClick={handleGetStarted}>Upgrade to Basic</Button>
              </CardContent>
            </Card>

            {/* Family Plan */}
            <Card className="relative">
              <CardHeader>
                <CardTitle className="text-xl">Family</CardTitle>
                <div className="flex items-baseline">
                  <span className="text-3xl font-bold">{billingPeriod === "monthly" ? "$9.99" : "$99.90"}</span>
                  <span className="text-muted-foreground ml-2">/{billingPeriod === "monthly" ? "month" : "year"}</span>
                </div>
                <CardDescription>Unlimited access to the complete platform</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Unlimited everything</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />All security & biometric features</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Advanced analytics</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Video wills</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Legacy messages</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />Trust management</li>
                  <li className="flex items-center"><CheckCircle className="h-4 w-4 text-green-500 mr-2" />24/7 premium support</li>
                </ul>
                <Button className="w-full mt-6" onClick={handleGetStarted}>Upgrade to Family</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-display font-bold mb-6">
              Protect your family's future today
            </h2>
            <p className="text-xl mb-8 text-primary-foreground/80">
              Join over 50,000 families who trust Logwill with their most important documents and legacy planning.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={handleGetStarted}
                className="text-lg px-8 py-6 bg-white text-primary hover:bg-gray-50"
              >
                Create Your Will Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <div className="text-sm text-primary-foreground/80">
                <Clock className="inline w-4 h-4 mr-2" />
                Average setup time: 10 minutes
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="mb-4">
                <Logo variant="light" />
              </div>
              <p className="text-gray-400 mb-6 max-w-md">
                The world's most secure digital estate planning platform. Protect your legacy with military-grade security and intuitive design.
              </p>
              <div className="flex items-center space-x-1 mb-2">
                {[1,2,3,4,5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="ml-2 font-semibold">4.9</span>
              </div>
              <div className="text-sm text-gray-400">Rated by 2,500+ customers</div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase mb-4">Product</h3>
              <ul className="space-y-3">
                <li><a href="#features" className="text-gray-300 hover:text-white transition-colors">Features</a></li>
                <li><a href="#security" className="text-gray-300 hover:text-white transition-colors">Security</a></li>
                <li><a href="#testimonials" className="text-gray-300 hover:text-white transition-colors">Reviews</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase mb-4">Support</h3>
              <ul className="space-y-3">
                <li><a href="/help-center" className="text-gray-300 hover:text-white transition-colors" data-testid="link-help-center">Help Center</a></li>
                <li><a href="/contact-support" className="text-gray-300 hover:text-white transition-colors" data-testid="link-contact-us">Contact Us</a></li>
                <li><a href="mailto:support@logwill.com" className="text-gray-300 hover:text-white transition-colors" data-testid="link-email-support">support@logwill.com</a></li>
              </ul>
            </div>
          </div>
          
          {/* Legal Disclaimer */}
          <div className="border-t border-gray-800 mt-12 pt-8">
            <div className="max-w-5xl mx-auto">
              <h3 className="text-lg font-semibold text-white mb-6 text-center">Important Legal Disclaimer</h3>
              <div className="bg-gray-800 rounded-lg p-6 md:p-8">
                <div className="text-sm text-gray-300 leading-relaxed space-y-4">
                  <p>
                    When you complete identity verification with a Logwill-approved notary or witness, you grant Logwill a limited power of attorney. This authority is restricted solely to executing, authenticating, and maintaining your will and related documents that you personally submit through your Logwill account. Logwill will never create, alter, or revoke documents on your behalf without your direct instruction.
                  </p>
                  <p>
                    All changes to your documents must be initiated and confirmed by you through secure login, two-factor authentication, and/or biometric verification. Logwill acts only as a digital custodian and legal facilitator of your instructions. All wills or updates processed through Logwill require prior validation by approved witnesses or notaries, in accordance with applicable state law. Logwill's authority under limited POA ensures that these updates are binding and court-ready, provided all legal requirements are met.
                  </p>
                  <p>
                    Because estate laws vary by state and country, Logwill does not guarantee that electronic wills are recognized everywhere. Users are responsible for confirming enforceability in their jurisdiction. Logwill is not a law firm and does not provide legal advice. For legal interpretation of your will or estate plan, you should consult with a licensed attorney in your jurisdiction.
                  </p>
                  <p>
                    Every change is timestamped, logged, and may include video or digital verification. This creates a transparent audit trail that can be presented in probate or court proceedings if necessary.
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-400 text-sm">
                © 2025 Logwill. All rights reserved.
              </p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Privacy Policy</a>
                <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Terms of Service</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}