"use client";

import * as React from "react";
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ImportProgress, ImportStatus } from "@/lib/import-export/csv-utils";

interface ImportProgressProps {
  progress: ImportProgress;
  onReset: () => void;
  onRetry?: () => void;
  className?: string;
}

const statusConfig: Record<
  ImportStatus,
  { icon: React.ReactNode; label: string; color: string }
> = {
  idle: {
    icon: <AlertCircle className="w-5 h-5" />,
    label: "Ready",
    color: "text-muted-foreground",
  },
  parsing: {
    icon: <Loader2 className="w-5 h-5 animate-spin" />,
    label: "Parsing file...",
    color: "text-blue-600",
  },
  mapping: {
    icon: <Loader2 className="w-5 h-5 animate-spin" />,
    label: "Processing mappings...",
    color: "text-blue-600",
  },
  preview: {
    icon: <Loader2 className="w-5 h-5 animate-spin" />,
    label: "Generating preview...",
    color: "text-blue-600",
  },
  importing: {
    icon: <Loader2 className="w-5 h-5 animate-spin" />,
    label: "Importing data...",
    color: "text-blue-600",
  },
  completed: {
    icon: <CheckCircle2 className="w-5 h-5" />,
    label: "Import completed!",
    color: "text-green-600",
  },
  error: {
    icon: <XCircle className="w-5 h-5" />,
    label: "Import failed",
    color: "text-red-600",
  },
};

export function ImportProgress({
  progress,
  onReset,
  onRetry,
  className,
}: ImportProgressProps) {
  const config = statusConfig[progress.status];
  const percentage =
    progress.total > 0
      ? Math.round((progress.current / progress.total) * 100)
      : 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Status header */}
      <div className="flex items-center gap-3">
        <div className={cn("flex-shrink-0", config.color)}>{config.icon}</div>
        <div>
          <p className={cn("font-medium", config.color)}>{config.label}</p>
          <p className="text-sm text-muted-foreground">{progress.message}</p>
        </div>
      </div>

      {/* Progress bar */}
      {(progress.status === "importing" ||
        progress.status === "parsing" ||
        progress.status === "mapping") && (
        <div className="space-y-2">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {progress.current.toLocaleString()} / {progress.total.toLocaleString()}
            </span>
            <span>{percentage}%</span>
          </div>
        </div>
      )}

      {/* Completed summary */}
      {progress.status === "completed" && (
        <div className="p-4 rounded-lg bg-green-50 border border-green-200">
          <div className="flex items-center gap-2 text-green-700 font-medium">
            <CheckCircle2 className="w-5 h-5" />
            Successfully imported {progress.current.toLocaleString()} of{" "}
            {progress.total.toLocaleString()} records
          </div>
        </div>
      )}

      {/* Error details */}
      {progress.status === "error" && progress.errors.length > 0 && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-2">
          <div className="flex items-center gap-2 text-red-700 font-medium">
            <AlertCircle className="w-5 h-5" />
            Import failed with errors
          </div>
          <ul className="text-sm text-red-600 space-y-1 max-h-40 overflow-y-auto">
            {progress.errors.slice(0, 10).map((error, index) => (
              <li key={index}>{error}</li>
            ))}
            {progress.errors.length > 10 && (
              <li className="italic">
                ...and {progress.errors.length - 10} more errors
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Action buttons */}
      {(progress.status === "completed" || progress.status === "error") && (
        <div className="flex gap-3 pt-2">
          {progress.status === "error" && onRetry && (
            <button onClick={onRetry} className="btn-primary">
              Retry Import
            </button>
          )}
          <button onClick={onReset} className="btn-secondary">
            {progress.status === "completed" ? "Done" : "Cancel"}
          </button>
        </div>
      )}
    </div>
  );
}
