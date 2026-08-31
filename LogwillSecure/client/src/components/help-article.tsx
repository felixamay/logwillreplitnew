import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { Link } from "wouter";

interface HelpArticleProps {
  title: string;
  category: string;
  content: React.ReactNode;
}

export default function HelpArticle({ title, category, content }: HelpArticleProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/help-center">
            <a className="inline-flex items-center text-blue-100 hover:text-white mb-4 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Help Center
            </a>
          </Link>
          <div className="flex items-center space-x-3 mb-2">
            <HelpCircle className="h-8 w-8" style={{strokeWidth: '2'}} />
            <span className="text-blue-100 text-sm font-medium">{category}</span>
          </div>
          <h1 className="text-3xl font-light">{title}</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-8 prose prose-blue max-w-none">
            {content}
          </CardContent>
        </Card>

        {/* Need More Help */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">Still have questions?</p>
          <Link href="/contact-support">
            <Button className="bg-blue-600 hover:bg-blue-700">
              Contact Support
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
