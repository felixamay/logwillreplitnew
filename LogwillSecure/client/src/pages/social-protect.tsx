import { Link } from "wouter";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Smartphone,
  Scale,
  Shield,
  Users,
  AlertTriangle,
  Copyright,
  ArrowRight,
  CheckCircle
} from "lucide-react";

export default function SocialProtect() {
  const features = [
    {
      icon: Scale,
      title: "Legal Support",
      description: "Access professional support for account disputes and digital platform issues. Subject to eligibility and membership terms."
    },
    {
      icon: AlertTriangle,
      title: "Account Recovery Assistance",
      description: "Receive guidance and support during account disruptions.",
      items: ["Suspensions", "Bans", "Monetization issues", "Unauthorized access"]
    },
    {
      icon: Users,
      title: "Creator Protection",
      description: "Support services for creators who rely on digital platforms for income. Eligibility-based assistance subject to membership terms."
    },
    {
      icon: Shield,
      title: "Small Claims Assistance",
      description: "Help members understand and prepare qualifying claims involving disputes under $10,000. Subject to verification and membership limits."
    },
    {
      icon: Copyright,
      title: "Copyright Assistance",
      description: "Professional support resources for copyright-related issues affecting your digital content and intellectual property."
    },
    {
      icon: Smartphone,
      title: "Platform Dispute Assistance",
      description: "Guidance and support when navigating disputes with major online platforms and social media networks."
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
              <Link href="/social-protect" className="text-sm font-medium text-blue-600">Social Protect</Link>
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
              <Smartphone className="h-4 w-4 mr-2 inline" />
              Social Protect
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Protect Your Digital Presence
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Your social media accounts, online businesses, and digital content are valuable assets. Social Protect provides support services when your accounts face unexpected challenges.
            </p>
            <Link href="/auth">
              <Button size="lg" className="px-8 py-4 h-14 text-lg">
                Explore Social Protect
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Membership Benefits</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Social Protect is available as an additional protection service for Logwill members. All benefits are subject to eligibility, verification, and membership terms.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow duration-300 border-gray-200">
                  <CardHeader>
                    <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-blue-100 mb-4">
                      <feature.icon className="h-7 w-7 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm leading-relaxed mb-3">{feature.description}</p>
                    {feature.items && (
                      <ul className="space-y-1">
                        {feature.items.map((item, i) => (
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

      {/* Disclaimer */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Important Information</h3>
                <p className="text-sm text-gray-700 leading-relaxed mb-2">
                  Social Protect benefits are membership support services, not insurance products. All assistance is subject to eligibility, verification, membership limits, and terms and conditions.
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Logwill does not guarantee account recovery or legal outcomes. Professional support services are provided through our network of verified professionals.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to protect your digital presence?</h2>
          <p className="text-blue-100 mb-8 max-w-xl mx-auto">
            Join Logwill and access professional support services for your digital accounts and online presence.
          </p>
          <Link href="/auth">
            <Button size="lg" variant="secondary" className="px-8 bg-white text-blue-600 hover:bg-gray-50">
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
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
