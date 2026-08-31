import { Link } from "wouter";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  FileText,
  Users,
  Globe,
  MessageSquare,
  Folder,
  UserCheck,
  ArrowRight,
  CheckCircle,
  ChevronRight
} from "lucide-react";

export default function EstateProtection() {
  const sections = [
    {
      icon: FileText,
      title: "Will Protection",
      description: "Create and securely store your estate instructions. Your will is kept safe, organized, and ready when your loved ones need it."
    },
    {
      icon: UserCheck,
      title: "Power of Attorney",
      description: "Prepare instructions that allow trusted individuals to act on your behalf when legally appropriate. Subject to applicable state and local laws."
    },
    {
      icon: Globe,
      title: "Digital Estate Protection",
      description: "Protect your digital assets including social media accounts, websites, online businesses, digital files, and intellectual property.",
      items: ["Social media accounts", "Websites", "Online businesses", "Digital files", "Intellectual property"]
    },
    {
      icon: MessageSquare,
      title: "Legacy Protection",
      description: "Store personal messages, videos, important instructions, and family information for the people who matter most.",
      items: ["Messages", "Videos", "Important instructions", "Family information"]
    },
    {
      icon: Folder,
      title: "Secure Document Vault",
      description: "Keep all your important estate documents in one encrypted, organized location with easy access for authorized individuals."
    },
    {
      icon: Users,
      title: "Executor Guidance",
      description: "Step-by-step support for your chosen executor to help them carry out your wishes efficiently and accurately."
    }
  ];

  const workflow = [
    "Create Document",
    "Review Requirements",
    "Complete Required Signing",
    "Witness / Notary Process",
    "Upload Completed Document",
    "Estate Plan Activated"
  ];

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <Logo />
            <nav className="hidden md:flex items-center space-x-4 lg:space-x-6">
              <Link href="/" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Home</Link>
              <Link href="/estate-protection" className="text-sm font-medium text-blue-600">Estate Protection</Link>
              <Link href="/social-protect" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Social Protect</Link>
              <Link href="/legal-network" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Legal Network</Link>
              <Link href="/resources" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Resources</Link>
            </nav>
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Link href="/auth">
                <Button variant="ghost" size="sm" className="text-xs sm:text-sm px-2 sm:px-4">Log In</Button>
              </Link>
              <Link href="/auth">
                <Button variant="default" size="sm" className="text-xs sm:text-sm px-3 sm:px-6">
                  Get Protected <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-blue-50 via-white to-blue-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-4 px-4 py-2 bg-blue-100 text-blue-700 border-blue-200">
              <Shield className="h-4 w-4 mr-2 inline" />
              Estate Protection
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Protect What You Built
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Your estate is more than physical property. It includes your memories, financial assets, businesses, and digital presence. Logwill helps you organize your wishes and make it easier for your loved ones to follow your plans.
            </p>
            <Link href="/auth">
              <Button size="lg" className="px-8 py-4 h-14 text-lg">
                Explore Estate Protection
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Sections */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">What's Included</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Comprehensive membership benefits to help you protect and organize your estate. Subject to membership terms and eligibility.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sections.map((section, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow duration-300 border-gray-200">
                  <CardHeader>
                    <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-blue-100 mb-4">
                      <section.icon className="h-7 w-7 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg">{section.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm leading-relaxed mb-3">{section.description}</p>
                    {section.items && (
                      <ul className="space-y-1">
                        {section.items.map((item, i) => (
                          <li key={i} className="flex items-center text-sm text-gray-700">
                            <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Execution Center / Workflow */}
      <section className="py-16 sm:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4 px-4 py-2 bg-blue-100 text-blue-700 border-blue-200">
                Estate Execution Center
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
              <p className="text-gray-600">
                Follow our guided process to ensure your estate plan is properly completed and legally activated.
              </p>
            </div>
            <div className="space-y-4">
              {workflow.map((step, index) => (
                <div key={index} className="flex items-center">
                  <div className="flex-shrink-0 flex flex-col items-center">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    {index < workflow.length - 1 && (
                      <div className="w-0.5 h-8 bg-blue-200 mt-1" />
                    )}
                  </div>
                  <div className={`ml-4 flex-1 p-4 rounded-lg ${index === workflow.length - 1 ? 'bg-green-50 border border-green-200' : 'bg-white border border-gray-200'}`}>
                    <span className={`font-medium ${index === workflow.length - 1 ? 'text-green-700' : 'text-gray-800'}`}>
                      {step}
                    </span>
                    {index === workflow.length - 1 && (
                      <CheckCircle className="inline h-4 w-4 text-green-500 ml-2" />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/auth">
                <Button size="lg" className="px-8">
                  Start Your Estate Plan
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <Logo variant="light" />
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <Link href="/estate-protection" className="hover:text-white transition-colors">Estate Protection</Link>
              <Link href="/social-protect" className="hover:text-white transition-colors">Social Protect</Link>
              <Link href="/legal-network" className="hover:text-white transition-colors">Legal Network</Link>
              <Link href="/resources" className="hover:text-white transition-colors">Resources</Link>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm text-gray-500">
            <p>© 2025 Logwill. All rights reserved. Membership benefits are subject to eligibility, verification, and terms and conditions.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
