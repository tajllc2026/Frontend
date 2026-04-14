"use client";

import { useState, useCallback, useRef, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { companiesApi } from "@/lib/api";
import { extractArray } from "@/lib/pagination-helpers";
import type { CompanyDocument, Company, PaginatedCompanyResponse } from "@/types";
import { UploadProgressBar } from "@/components/ui/upload-progress-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  ArrowLeft,
  Upload,
  FileText,
  Trash2,
  Download,
  Eye,
  X,
  FileImage,
  FileSpreadsheet,
  File,
  Building2,
  Plus,
  Film,
} from "lucide-react";

// Helper to extract a displayable filename from a URL
function getFileName(url: string): string {
  try {
    const parts = url.split("/");
    const raw = parts[parts.length - 1];
    // Remove leading timestamp-random prefix like "1773766485640-701241667_"
    const cleaned = raw.replace(/^\d+-\d+_/, "");
    return decodeURIComponent(cleaned);
  } catch {
    return url;
  }
}

// Get file extension
function getFileExtension(url: string): string {
  const name = getFileName(url);
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return ext;
}

// Choose icon based on file type
function FileTypeIcon({ url, className }: { url: string; className?: string }) {
  const ext = getFileExtension(url);
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext)) {
    return <FileImage className={className} />;
  }
  if (["mp4", "webm", "ogg", "mov", "avi"].includes(ext)) {
    return <Film className={className} />;
  }
  if (["xls", "xlsx", "csv"].includes(ext)) {
    return <FileSpreadsheet className={className} />;
  }
  if (["pdf"].includes(ext)) {
    return <FileText className={className} />;
  }
  return <File className={className} />;
}

// Check if file is previewable as image
function isImageFile(url: string): boolean {
  const ext = getFileExtension(url);
  return ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext);
}

// Check if file is previewable as video
function isVideoFile(url: string): boolean {
  const ext = getFileExtension(url);
  return ["mp4", "webm", "ogg", "mov", "avi"].includes(ext);
}

// Format date for display
function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

// Normalize documents: handle both old plain-string URLs and new {link, description, date} objects
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeDocument(doc: any): CompanyDocument {
  if (typeof doc === "string") {
    return { link: doc, description: getFileName(doc), date: "" };
  }
  return {
    _id: doc._id,
    link: doc.link || "",
    description: doc.description || getFileName(doc.link || ""),
    date: doc.date || "",
  };
}

function CompanyDocumentsContent() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const companyId = params.id as string;

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [descriptions, setDescriptions] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<CompanyDocument | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const uploadCompleteTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch all companies and find the current one
  const { data: companiesResponse, isLoading } = useQuery<PaginatedCompanyResponse>({
    queryKey: ["companies"],
    queryFn: () => companiesApi.getAll(1, 10000),
  });
  const companies: Company[] = extractArray<Company>(companiesResponse);

  const company = companies.find((c) => c._id === companyId);

  // Upload documents mutation with progress tracking
  const uploadMutation = useMutation({
    mutationFn: async ({ files, descs }: { files: File[]; descs: string[] }) => {
      const formData = new FormData();
      formData.append("id", companyId);
      files.forEach((file) => {
        formData.append("documents", file);
      });
      formData.append("descriptions", JSON.stringify(descs));
      setUploadProgress(0);
      setIsUploading(true);
      return companiesApi.addDocumentsWithProgress(formData, (progress) => {
        setUploadProgress(progress);
      });
    },
    onSuccess: () => {
      setUploadProgress(100);
      // Keep the bike at 100% for a moment before hiding
      uploadCompleteTimerRef.current = setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
        setSelectedFiles([]);
        setDescriptions([]);
      }, 1500);
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Documents uploaded successfully");
    },
    onError: () => {
      setIsUploading(false);
      setUploadProgress(0);
      toast.error("Failed to upload documents");
    },
  });

  // Delete document mutation
  const deleteMutation = useMutation({
    mutationFn: async (fileUrl: string) => {
      return companiesApi.deleteDocument(companyId, fileUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      setDeleteConfirm(null);
      toast.success("Document deleted successfully");
    },
    onError: () => toast.error("Failed to delete document"),
  });

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...droppedFiles]);
      setDescriptions((prev) => [...prev, ...droppedFiles.map(() => "")]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setSelectedFiles((prev) => [...prev, ...newFiles]);
      setDescriptions((prev) => [...prev, ...newFiles.map(() => "")]);
    }
    e.target.value = "";
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setDescriptions((prev) => prev.filter((_, i) => i !== index));
  };

  const updateDescription = (index: number, value: string) => {
    setDescriptions((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      uploadMutation.mutate({ files: selectedFiles, descs: descriptions });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-muted-foreground">Company not found</p>
        <Button variant="outline" onClick={() => router.push("/dashboard/companies")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Companies
        </Button>
      </div>
    );
  }

  // Normalize documents to handle both old string format and new object format
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawDocs = (company.documents || []) as any[];
  const documents: CompanyDocument[] = rawDocs.map(normalizeDocument).filter((d) => d.link).reverse();

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-start gap-4"
      >
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push("/dashboard/companies")}
          className="shrink-0 mt-0.5"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {company.companyName}
              </h1>
              <p className="text-muted-foreground text-sm">
                {company.registrationNo} &middot; Document Management
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <FileText className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Documents</p>
              <p className="text-2xl font-bold">{documents.length}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Upload Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Drop zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`
                relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer
                ${isDragOver
                  ? "border-primary bg-primary/5 scale-[1.01]"
                  : "border-border hover:border-primary/50 hover:bg-muted/30"
                }
              `}
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <input
                id="file-input"
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.webp,.csv,.txt,.mp4,.mov,.avi,.mkv,video/*"
              />
              <div className="flex flex-col items-center gap-3">
                <div className={`
                  h-14 w-14 rounded-full flex items-center justify-center transition-colors
                  ${isDragOver ? "bg-primary/20" : "bg-muted"}
                `}>
                  <Upload className={`h-6 w-6 ${isDragOver ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {isDragOver ? "Drop files here" : "Click to upload or drag & drop"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PDF, DOC, XLS, Images, Video and more
                  </p>
                </div>
              </div>
            </div>

            {/* Selected files preview */}
            <AnimatePresence mode="popLayout">
              {selectedFiles.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  <p className="text-sm font-medium text-foreground">
                    Selected Files ({selectedFiles.length})
                  </p>
                  <div className="space-y-2">
                    {selectedFiles.map((file, index) => (
                      <motion.div
                        key={`${file.name}-${index}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                      >
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2">
                          <span className="text-sm truncate shrink-0 max-w-[200px]">{file.name}</span>
                          <Input
                            placeholder="Description (optional)"
                            value={descriptions[index] || ""}
                            onChange={(e) => updateDescription(index, e.target.value)}
                            className="h-8 text-sm flex-1"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSelectedFile(index)}
                          className="p-1 text-muted-foreground hover:text-destructive rounded transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                  {/* Bike upload progress */}
                  <AnimatePresence>
                    {isUploading && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <UploadProgressBar progress={uploadProgress} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex justify-end">
                    <Button onClick={handleUpload} disabled={uploadMutation.isPending || isUploading}>
                      {uploadMutation.isPending || isUploading ? (
                        <>
                          <Spinner className="h-4 w-4 mr-2" />
                          Uploading... {uploadProgress}%
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-2" />
                          Upload {selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""}
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>

      {/* Documents Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Company Documents
            </CardTitle>
          </CardHeader>
          <CardContent>
            {documents.length === 0 ? (
              <div className="text-center py-12">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium">No documents uploaded</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Upload documents using the section above
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {documents.map((doc, index) => (
                    <motion.div
                      key={doc._id || doc.link}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="group relative border rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-background"
                    >
                      {/* Preview area */}
                      <div className="h-32 bg-muted/50 flex flex-col items-center justify-center relative overflow-hidden">
                        {isImageFile(doc.link) ? (
                          <img
                            src={doc.link}
                            alt={doc.description || getFileName(doc.link)}
                            className="h-full w-full object-cover"
                          />
                        ) : isVideoFile(doc.link) ? (
                          <div className="h-full w-full bg-black flex items-center justify-center text-muted-foreground">
                             <Film className="h-10 w-10 opacity-50" />
                          </div>
                        ) : (
                          <FileTypeIcon url={doc.link} className="h-12 w-12 text-muted-foreground/50" />
                        )}
                      </div>

                      {/* File info */}
                      <div className="p-3">
                        <p className="text-sm font-medium truncate" title={doc.description || getFileName(doc.link)}>
                          {doc.description || getFileName(doc.link)}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-muted-foreground uppercase">
                            {getFileExtension(doc.link)} file
                          </p>
                          {doc.date && (
                            <p className="text-xs text-muted-foreground">
                              {formatDate(doc.date)}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {(isImageFile(doc.link) || isVideoFile(doc.link)) && (
                          <button
                            type="button"
                            onClick={() => setPreviewUrl(doc.link)}
                            className="p-1.5 bg-background/90 backdrop-blur rounded-lg shadow-sm hover:bg-background transition-colors"
                            title="Preview"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <a
                          href={doc.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-background/90 backdrop-blur rounded-lg shadow-sm hover:bg-background transition-colors"
                          title="Download / Open"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirm(doc)}
                          className="p-1.5 bg-background/90 backdrop-blur rounded-lg shadow-sm hover:bg-destructive/10 hover:text-destructive transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Image and Video Preview Dialog */}
      <Dialog open={!!previewUrl} onOpenChange={() => setPreviewUrl(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewUrl ? getFileName(previewUrl) : "Preview"}</DialogTitle>
            <DialogDescription>Document preview</DialogDescription>
          </DialogHeader>
          {previewUrl && (
            <div className="mt-2 flex justify-center bg-black/5 rounded-lg overflow-hidden">
              {isVideoFile(previewUrl) ? (
                <video
                  src={previewUrl}
                  controls
                  autoPlay
                  className="w-full max-h-[70vh] object-contain rounded-lg"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Document preview"
                  className="w-full max-h-[70vh] object-contain rounded-lg"
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this document? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {deleteConfirm && (
            <div className="space-y-4 mt-2">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <FileTypeIcon url={deleteConfirm.link} className="h-5 w-5 text-muted-foreground shrink-0" />
                <p className="text-sm min-w-0 break-all">{deleteConfirm.description || getFileName(deleteConfirm.link)}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deleteMutation.mutate(deleteConfirm.link)}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? (
                    <>
                      <Spinner className="h-4 w-4 mr-2" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function CompanyDocumentsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Spinner className="h-8 w-8" />
        </div>
      }
    >
      <CompanyDocumentsContent />
    </Suspense>
  );
}
