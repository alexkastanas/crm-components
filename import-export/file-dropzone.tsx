"use client";

import * as React from "react";
import { Upload, FileText, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { CsvRow, validateCSVFile } from "@/lib/import-export/csv-utils";

interface FileDropzoneProps {
  onFileSelect: (file: File, content: string) => void;
  accept?: string;
  maxSizeMB?: number;
  disabled?: boolean;
  className?: string;
}

interface FileDropzoneState {
  isDragging: boolean;
  error: string | null;
  fileName: string | null;
}

export function FileDropzone({
  onFileSelect,
  accept = ".csv",
  maxSizeMB = 10,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const [state, setState] = React.useState<FileDropzoneState>({
    isDragging: false,
    error: null,
    fileName: null,
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const validateAndProcessFile = async (file: File) => {
    const validation = validateCSVFile(file, maxSizeMB);
    
    if (!validation.valid) {
      setState((prev) => ({ ...prev, error: validation.error || "Invalid file", fileName: null }));
      return;
    }

    try {
      const text = await file.text();
      setState((prev) => ({ ...prev, error: null, fileName: file.name }));
      onFileSelect(file, text);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: "Failed to read file. Please try again.",
        fileName: null,
      }));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setState((prev) => ({ ...prev, isDragging: true }));
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, isDragging: false }));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, isDragging: false }));
    
    if (disabled) return;

    const file = e.dataTransfer.files[0];
    if (file) {
      validateAndProcessFile(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndProcessFile(file);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setState({ isDragging: false, error: null, fileName: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={cn("relative", className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200",
          "hover:border-primary/50 hover:bg-primary/5",
          state.isDragging && "border-primary bg-primary/10",
          (disabled || state.error) && "opacity-50 cursor-not-allowed hover:border-border hover:bg-transparent",
          state.error && "border-red-500 hover:border-red-500 hover:bg-red-50"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileInput}
          disabled={disabled}
          className="hidden"
        />

        {state.fileName ? (
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-foreground">{state.fileName}</p>
              <p className="text-xs text-muted-foreground">Click to change file</p>
            </div>
            <button
              onClick={clearFile}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Drop your CSV file here, or <span className="text-primary">browse</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {accept} files up to {maxSizeMB}MB
              </p>
            </div>
          </div>
        )}
      </div>

      {state.error && (
        <div className="flex items-center gap-2 mt-2 text-sm text-red-600">
          <AlertCircle className="w-4 h-4" />
          {state.error}
        </div>
      )}
    </div>
  );
}
