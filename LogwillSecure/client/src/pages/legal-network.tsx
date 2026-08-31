import { Link } from "wouter";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Scale,
  UserCheck,
  FileText,
  DollarSign,
  MapPin,
  ArrowRight,
  CheckCircle
} from "lucide-react";

export default function LegalNetwork() {
  const professionals = [
    {
      icon: Scale,
      title: "Attorneys",
      description: "Connect with verified attorneys who specialize in estate planning, digital asset protection, and related legal matters in your area."
    },
    {
      icon: FileText,
      title: "Notaries",
      description: "Find certified notaries to authenticate your estate documents, witness signatures, and ensure your paperwork is legally compliant."
    },
    {
      icon: UserCheck,
      title: "Estate Professionals",
      description: "Work with experienced estate planning professionals who can guide you through the process of organizing and protecting your legacy."
    },
    {
      icon: DollarSign,
      title: "Financial Professionals",
      description: "Access financial advisors and wealth management professionals who can help you assess and plan your estate's financial future."
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <Logo />
            <nav className="hidden md:flex items-center space-x-4 lg:space-x-6">
              <Link href="/" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Home</Link>
              <Link href="/estate-protection" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Estate Protection</Link>
              <Link href="/social-protect" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Social Protect</Link>
              <Link href="/legal-network" className="text-sm font-medium text-blue-600">Legal Network</Link>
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
              <Scale className="h-4 w-4 mr-2 inline" />
              Legal Network
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Connect with Verified Professionals
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Logwill connects you with a trusted network of attorneys, notaries, estate professionals, and financial advisors. Get the professional support you need, based on your specific situation and location.
            </p>
            <Link href="/auth">
              <Button size="lg" className="px-8 py-4 h-14 text-lg">
                Find a Professional
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Professional Types */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Our Network Includes</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                All professionals in our network are verified. Users can request professional assistance based on their needs and location.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {professionals.map((pro, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow duration-300 border-gray-200">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-blue-100 flex-shrink-0">
                        <pro.icon className="h-7 w-7 text-blue-600" />
                      </div>
                      <CardTitle className="text-xl">{pro.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 leading-relaxed">{pro.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: UserCheck,
                  step: "1",
                  title: "Create Your Account",
                  description: "Sign up for a Logwill membership to access the legal network and professional services."
                },
                {
                  icon: MapPin,
                  step: "2",
                  title: "Describe Your Needs",
                  description: "Tell us what type of professional assistance you're looking for and your general location."
                },
                {
                  icon: Scale,
                  step: "3",
                  title: "Connect with a Professional",
                  description: "We match you with a verified professional from our network who can assist with your specific needs."
                }
              ].map((step, index) => (
                <Card key={index} className="text-center border-blue-100 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-8">
                    <div className="flex items-center justify-center h-16 w-16 rounded-full bg-blue-600 text-white text-2xl font-bold mx-auto mb-4">
                      {step.step}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/auth">
                <Button size="lg" className="px-8">
                  Get Started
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
            <p>© 2025 Logwill. All rights reserved. Professional support services are subject to availability and eligibility.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
