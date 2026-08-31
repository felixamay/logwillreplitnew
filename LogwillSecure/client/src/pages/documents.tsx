import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Document } from "@shared/schema";
import { 
  Upload, 
  FileText, 
  Image, 
  File, 
  Trash2, 
  Download, 
  Calendar,
  FolderOpen,
  Send,
  Scale
} from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Documents() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState("general");
  const [description, setDescription] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  // Fetch assigned lawyers for forwarding documents
  const { data: assignmentsResponse } = useQuery<any>({
    queryKey: ["/api/client/assignments"],
    queryFn: async () => {
      const response = await apiRequest("/api/client/assignments", "GET");
      if (!response.ok) {
        throw new Error('Failed to fetch assignments');
      }
      return await response.json();
    },
  });

  const assignments = Array.isArray(assignmentsResponse) ? assignmentsResponse : [];

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Document uploaded",
        description: "Your document has been successfully uploaded.",
      });
      setIsDialogOpen(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload document",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/documents/${id}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Document deleted",
        description: "Document has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to delete document",
        variant: "destructive",
      });
    },
  });

  // Forward document to lawyer mutation
  const forwardDocumentMutation = useMutation({
    mutationFn: async ({ documentId, lawyerId }: { documentId: number; lawyerId: string }) => {
      const response = await apiRequest(`/api/documents/${documentId}/forward`, "POST", { lawyerId });
      if (!response.ok) {
        throw new Error('Failed to forward document');
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Document Forwarded",
        description: "Document has been sent to your lawyer for review.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to forward document",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedFile(null);
    setCategory("general");
    setDescription("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a file to upload.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("category", category);
    formData.append("description", description);

    uploadMutation.mutate(formData);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this document?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleForwardToLawyer = (documentId: number, lawyerId: string) => {
    if (confirm("Are you sure you want to forward this document to your lawyer for review?")) {
      forwardDocumentMutation.mutate({ documentId, lawyerId });
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) {
      return <Image className="h-6 w-6" />;
    } else if (fileType === "application/pdf") {
      return <FileText className="h-6 w-6" />;
    } else {
      return <File className="h-6 w-6" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const categories = [
    { value: "will", label: "Will & Testament" },
    { value: "insurance", label: "Insurance" },
    { value: "property", label: "Property Documents" },
    { value: "financial", label: "Financial" },
    { value: "legal", label: "Legal Documents" },
    { value: "medical", label: "Medical Records" },
    { value: "personal", label: "Personal Documents" },
    { value: "general", label: "General" },
  ];

  if (isLoading) {
    return <div>Loading documents...</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Documents</h1>
          <p className="text-sm sm:text-base text-gray-600">Securely store and manage your important documents</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto" data-testid="button-add-document">
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Upload Document</DialogTitle>
              <DialogDescription>
                Select a file to upload to your secure document storage.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pb-2">
              <div>
                <Label htmlFor="file">Select File</Label>
                <Input
                  id="file"
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, GIF (Max 10MB)
                </p>
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a description for this document"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleUpload} 
                disabled={!selectedFile || uploadMutation.isPending}
              >
                {uploadMutation.isPending ? "Uploading..." : "Upload Document"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Power of Attorney Template Section */}
      <Card className="mb-6 border-blue-200 bg-blue-50">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Scale className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Power of Attorney Template</CardTitle>
          </div>
          <CardDescription>
            Download, sign, and upload your official LogWill Power of Attorney document
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <h3 className="font-semibold text-gray-900 mb-3">📄 Legal Authorization Document</h3>
            <p className="text-sm text-gray-700 mb-4">
              This Power of Attorney and Digital Will Declaration grants LogWill.com and its legal partners 
              the authority to manage and execute your digital estate according to your wishes.
            </p>
            
            <div className="space-y-3 mb-4">
              <h4 className="font-semibold text-sm text-gray-900">Instructions:</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                <li>Click the download button below to get the PDF template</li>
                <li>Print the document and fill in all required information</li>
                <li>Sign the document in the presence of three (3) witnesses</li>
                <li>Have all three witnesses sign and date the document</li>
                <li>Scan or photograph the completed, signed document</li>
                <li>Upload the signed document using the "Upload Document" button above</li>
                <li>Select "Legal Documents" as the category when uploading</li>
              </ol>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
              <p className="text-xs text-yellow-800">
                <strong>Important:</strong> This document is legally valid only in jurisdictions that recognize 
                digital wills and electronic testamentary instruments. Please verify the legal status in your 
                jurisdiction before signing.
              </p>
            </div>

            <Button 
              className="w-full sm:w-auto"
              onClick={() => window.location.href = '/api/download/power-of-attorney-template'}
              data-testid="button-download-poa"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Power of Attorney Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {documents.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 sm:py-16 px-4">
              <FolderOpen className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No documents uploaded yet</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4">
                Start building your digital vault by uploading important documents like wills, insurance policies, and property deeds.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="w-full sm:w-auto">
                <Upload className="h-4 w-4 mr-2" />
                Upload Your First Document
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {documents.map((document) => (
            <Card key={document.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3 sm:pb-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-primary">
                      {getFileIcon(document.fileType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm sm:text-base truncate">
                        {document.originalName}
                      </CardTitle>
                      <CardDescription className="capitalize text-xs sm:text-sm">
                        {document.category}
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-xs sm:text-sm text-gray-600">
                  <div className="flex items-center">
                    <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    {new Date(document.uploadedAt!).toLocaleDateString()}
                  </div>
                  <div className="flex items-center">
                    <File className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    {formatFileSize(document.fileSize)}
                  </div>
                  {document.description && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                      {document.description}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toast({
                        title: "Download",
                        description: "Download functionality will be implemented",
                      });
                    }}
                  >
                    <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                  {assignments.length > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleForwardToLawyer(document.id, assignments[0].lawyer?.id || assignments[0].lawyerId)}
                      disabled={forwardDocumentMutation.isPending}
                      title="Forward to your assigned lawyer for review"
                      data-testid={`button-forward-${document.id}`}
                    >
                      <Scale className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(document.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
