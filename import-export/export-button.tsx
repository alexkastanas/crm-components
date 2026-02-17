"use client";

import * as React from "react";
import { Download, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CsvRow, Contact, Company } from "@/lib/import-export/csv-utils";

interface ExportButtonProps {
  onExport: () => Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
  className?: string;
}

export function ExportButton({
  onExport,
  disabled = false,
  loading = false,
  label = "Export",
  className,
}: ExportButtonProps) {
  return (
    <button
      onClick={onExport}
      disabled={disabled || loading}
      className={cn(
        "btn-primary flex items-center gap-2",
        (disabled || loading) && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Exporting...
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          {label}
        </>
      )}
    </button>
  );
}

interface ExportOptionsProps {
  onExportAll: () => Promise<void>;
  onExportFiltered: () => Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  hasFilters?: boolean;
  className?: string;
}

export function ExportOptions({
  onExportAll,
  onExportFiltered,
  disabled = false,
  loading = false,
  hasFilters = false,
  className,
}: ExportOptionsProps) {
  return (
    <div className={cn("flex gap-2", className)}>
      <button
        onClick={onExportAll}
        disabled={disabled || loading}
        className={cn(
          "btn-secondary flex items-center gap-2",
          (disabled || loading) && "opacity-50 cursor-not-allowed"
        )}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        Export All
      </button>
      {hasFilters && (
        <button
          onClick={onExportFiltered}
          disabled={disabled || loading}
          className={cn(
            "btn-secondary flex items-center gap-2",
            (disabled || loading) && "opacity-50 cursor-not-allowed"
          )}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Export Filtered
        </button>
      )}
    </div>
  );
}

/**
 * Generate CSV export for contacts
 */
export function generateContactsCSV(
  contacts: (Contact & { company_name?: string | null })[],
  headers: string[] = ["First Name", "Last Name", "Email", "Phone", "Company Name"]
): string {
  const rows = contacts.map((contact) => ({
    "First Name": contact.first_name,
    "Last Name": contact.last_name || "",
    "Email": contact.email || "",
    "Phone": contact.phone || "",
    "Company Name": contact.company_name || "",
  }));

  return toCSVFromRows(rows, headers);
}

/**
 * Generate CSV export for companies
 */
export function generateCompaniesCSV(
  companies: Company[],
  headers: string[] = ["Company Name", "Website", "Phone", "Address", "Industry"]
): string {
  const rows = companies.map((company) => ({
    "Company Name": company.name,
    "Website": company.website || "",
    "Phone": company.phone || "",
    "Address": company.address || "",
    "Industry": company.industry || "",
  }));

  return toCSVFromRows(rows, headers);
}

/**
 * Convert array of objects to CSV string
 */
function toCSVFromRows(
  rows: Record<string, string>[],
  headers: string[]
): string {
  if (rows.length === 0) {
    return "";
  }

  // CSV header row
  const csvHeaders = headers.map((h) => `"${h.replace(/"/g, '""')}"`);
  
  // CSV data rows
  const csvRows = rows.map((row) => {
    return headers
      .map((header) => {
        const value = row[header] || "";
        return `"${value.toString().replace(/"/g, '""')}"`;
      })
      .join(",");
  });

  return [csvHeaders.join(","), ...csvRows].join("\n");
}

/**
 * Download CSV file
 */
export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}
