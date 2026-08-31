import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, HelpCircle, FileText, Shield, CreditCard, Settings, Mail, Phone } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function HelpCenter() {
  useDocumentTitle("Help Center", "Find answers to common questions about estate planning, security, financial assets, and account settings.");
  const [searchQuery, setSearchQuery] = useState("");

  const helpCategories = [
    {
      icon: FileText,
      title: "Getting Started",
      description: "Learn the basics of creating your estate plan",
      articles: [
        { title: "How to create your first will", link: "/help/create-will" },
        { title: "Adding beneficiaries to your estate", link: "/help/add-beneficiaries" },
        { title: "Uploading important documents", link: "/help/upload-documents" },
        { title: "Understanding will instructions", link: "/help/will-instructions" },
      ]
    },
    {
      icon: Shield,
      title: "Security & Privacy",
      description: "Keep your estate information secure",
      articles: [
        { title: "Two-factor authentication setup", link: "/help/2fa-setup" },
        { title: "WebAuthn passkey authentication", link: "/help/passkey-auth" },
        { title: "Understanding our security measures", link: "/help/security-measures" },
        { title: "Data privacy and encryption", link: "/help/privacy-encryption" },
      ]
    },
    {
      icon: CreditCard,
      title: "Financial Assets",
      description: "Manage your financial portfolio",
      articles: [
        { title: "Adding bank accounts", link: "/help/bank-accounts" },
        { title: "Cryptocurrency wallet management", link: "/help/crypto-wallets" },
        { title: "Investment holdings tracking", link: "/help/investments" },
        { title: "Tax planning scenarios", link: "/help/tax-planning" },
      ]
    },
    {
      icon: Settings,
      title: "Account Settings",
      description: "Customize your account preferences",
      articles: [
        { title: "Updating profile information", link: "/help/profile-update" },
        { title: "Notification preferences", link: "/help/notifications" },
        { title: "Subscription management", link: "/help/subscription" },
        { title: "Account security settings", link: "/help/account-security" },
      ]
    },
  ];

  const filteredCategories = helpCategories.map(category => ({
    ...category,
    articles: category.articles.filter(article =>
      article.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.articles.length > 0 || searchQuery === "");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <HelpCircle className="h-16 w-16 mx-auto mb-4" style={{strokeWidth: '2'}} />
            <h1 className="text-4xl font-light mb-4">How can we help you?</h1>
            <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
              Search our knowledge base or browse categories below to find answers to your questions
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search for help articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 text-lg bg-white text-gray-900"
                data-testid="input-search-help"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Help Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {filteredCategories.map((category) => (
            <Card key={category.title} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <category.icon className="h-6 w-6 text-blue-600" style={{strokeWidth: '2.5'}} />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{category.title}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {category.articles.map((article) => (
                    <li key={article.title}>
                      <a
                        href={article.link}
                        className="text-blue-600 hover:text-blue-700 hover:underline flex items-center"
                        data-testid={`link-help-${article.title.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                        {article.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Support Section */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-gray-900 to-gray-800 text-white">
          <CardContent className="p-8">
            <div className="text-center">
              <h2 className="text-2xl font-light mb-4">Still need help?</h2>
              <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
                Our support team is here to assist you with any questions or concerns
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Mail className="h-5 w-5" style={{strokeWidth: '2.5'}} />
                  <a href="mailto:support@logwill.com" className="text-blue-400 hover:text-blue-300" data-testid="link-email-support">
                    support@logwill.com
                  </a>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="h-5 w-5" style={{strokeWidth: '2.5'}} />
                  <span className="text-gray-300">1-800-LOGWILL</span>
                </div>
              </div>
              <Link href="/contact-support">
                <a className="inline-block bg-white text-gray-900 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors" data-testid="button-contact-support">
                  Contact Support
                </a>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
