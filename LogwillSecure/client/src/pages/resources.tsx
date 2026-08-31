import { Link } from "wouter";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Shield,
  Smartphone,
  FileText,
  Globe,
  Users,
  ArrowRight,
  ChevronRight
} from "lucide-react";

export default function Resources() {
  const categories = [
    {
      icon: FileText,
      title: "Estate Planning",
      color: "blue",
      articles: [
        {
          title: "Creating a Will",
          description: "A step-by-step guide to creating a legally sound will that protects your assets and honors your wishes."
        },
        {
          title: "Understanding Power of Attorney",
          description: "Learn about power of attorney, when it applies, and how to prepare documentation for trusted individuals."
        },
        {
          title: "Protecting Digital Assets",
          description: "How to identify, document, and plan for the transfer of your digital assets as part of your estate."
        }
      ]
    },
    {
      icon: Smartphone,
      title: "Digital Protection",
      color: "purple",
      articles: [
        {
          title: "Protecting Social Media Accounts",
          description: "Best practices for securing your social media profiles and planning for their management or closure."
        },
        {
          title: "Creator Safety",
          description: "Resources for digital creators to protect their content, income streams, and platform presence."
        },
        {
          title: "Online Business Protection",
          description: "How to safeguard your online business assets, including intellectual property, revenue, and customer data."
        }
      ]
    }
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case "blue": return { badge: "bg-blue-100 text-blue-700 border-blue-200", icon: "bg-blue-100 text-blue-600" };
      case "purple": return { badge: "bg-purple-100 text-purple-700 border-purple-200", icon: "bg-purple-100 text-purple-600" };
      default: return { badge: "bg-gray-100 text-gray-700 border-gray-200", icon: "bg-gray-100 text-gray-600" };
    }
  };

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
              <Link href="/legal-network" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">Legal Network</Link>
              <Link href="/resources" className="text-sm font-medium text-blue-600">Resources</Link>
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
              <BookOpen className="h-4 w-4 mr-2 inline" />
              Resources
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Learn & Stay Informed
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Access guides, articles, and information to help you make informed decisions about your estate, digital assets, and online protection.
            </p>
          </div>
        </div>
      </section>

      {/* Resource Categories */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto space-y-16">
            {categories.map((category, catIndex) => {
              const colors = getColorClasses(category.color);
              return (
                <div key={catIndex}>
                  <div className="flex items-center mb-8">
                    <div className={`flex items-center justify-center h-12 w-12 rounded-xl ${colors.icon} mr-4`}>
                      <category.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <Badge variant="secondary" className={`mb-1 ${colors.badge}`}>
                        {category.title}
                      </Badge>
                      <h2 className="text-2xl font-bold text-gray-900">{category.title}</h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {category.articles.map((article, artIndex) => (
                      <Card key={artIndex} className="hover:shadow-lg transition-shadow duration-300 border-gray-200 group cursor-pointer">
                        <CardHeader>
                          <CardTitle className="text-base group-hover:text-blue-600 transition-colors flex items-start justify-between">
                            {article.title}
                            <ChevronRight className="h-4 w-4 flex-shrink-0 mt-0.5 text-gray-400 group-hover:text-blue-600" />
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-600 text-sm leading-relaxed">{article.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to protect your estate?</h2>
          <p className="text-blue-100 mb-8 max-w-xl mx-auto">
            Put your knowledge to work. Join Logwill and start organizing your estate today.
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
            <p>© 2025 Logwill. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
