/**
 * CSV Import/Export Utilities for CRM Wizard
 * Supports contacts and companies import/export
 */

import type { Contact } from "@/app/(dashboard)/contacts/page";
import type { Company } from "@/app/(dashboard)/companies/page";

// Contact field mappings
export const CONTACT_CSV_HEADERS = [
  { key: "first_name", label: "First Name", required: true },
  { key: "last_name", label: "Last Name", required: false },
  { key: "email", label: "Email", required: false },
  { key: "phone", label: "Phone", required: false },
  { key: "company_name", label: "Company Name", required: false },
  { key: "company_id", label: "Company ID", required: false },
] as const;

// Company field mappings
export const COMPANY_CSV_HEADERS = [
  { key: "name", label: "Company Name", required: true },
  { key: "website", label: "Website", required: false },
  { key: "phone", label: "Phone", required: false },
  { key: "address", label: "Address", required: false },
  { key: "industry", label: "Industry", required: false },
] as const;

// Common import/export types
export type ImportType = "contacts" | "companies";
export type ImportStatus = "idle" | "parsing" | "mapping" | "preview" | "importing" | "completed" | "error";

export interface CsvRow {
  [key: string]: string;
}

export interface ColumnMapping {
  csvColumn: string;
  fieldKey: string;
}

export interface ImportPreview {
  totalRows: number;
  sampleRows: CsvRow[];
  mappings: ColumnMapping[];
  unmappedColumns: string[];
  validationErrors: string[];
}

export interface ImportProgress {
  current: number;
  total: number;
  status: ImportStatus;
  message: string;
  errors: string[];
}

/**
 * Parse CSV file content into an array of objects
 */
export function parseCSV(content: string): { headers: string[]; rows: CsvRow[] } {
  const lines = content.trim().split(/\r?\n/);
  
  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  // Parse headers
  const headers = parseCSVLine(lines[0]);
  
  // Parse data rows
  const rows: CsvRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: CsvRow = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() || "";
    });
    
    // Only add non-empty rows
    if (Object.values(row).some((v) => v !== "")) {
      rows.push(row);
    }
  }

  return { headers, rows };
}

/**
 * Parse a single CSV line, handling quoted values
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];
    
    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        result.push(current);
        current = "";
      } else {
        current += char;
      }
    }
  }
  
  result.push(current);
  return result;
}

/**
 * Convert array to CSV string
 */
export function toCSV<T extends Record<string, unknown>>(
  data: T[],
  headers: string[],
  fieldMappings: Record<string, string> = {}
): string {
  if (data.length === 0) {
    return "";
  }

  // Create header row
  const csvHeaders = headers.map((header) => {
    const displayName = Object.entries(fieldMappings).find(([_, v]) => v === header)?.[0] || header;
    return `"${displayName.replace(/"/g, '""')}"`;
  });

  // Create data rows
  const csvRows = data.map((row) => {
    return headers.map((header) => {
      const value = row[header] ?? "";
      const valueStr = String(value);
      return `"${valueStr.replace(/"/g, '""')}"`;
    }).join(",");
  });

  return [csvHeaders.join(","), ...csvRows].join("\n");
}

/**
 * Auto-map CSV columns to CRM fields based on fuzzy matching
 */
export function autoMapColumns(
  csvHeaders: string[],
  fieldOptions: Array<{ key: string; label: string; aliases?: string[] }>
): ColumnMapping[] {
  const mappings: ColumnMapping[] = [];
  const usedCsvColumns = new Set<string>();

  // First pass: exact matches (case-insensitive)
  for (const field of fieldOptions) {
    const csvColumn = csvHeaders.find(
      (h) => h.toLowerCase() === field.key.toLowerCase() ||
           h.toLowerCase() === field.label.toLowerCase()
    );

    if (csvColumn) {
      mappings.push({ csvColumn, fieldKey: field.key });
      usedCsvColumns.add(csvColumn);
    }
  }

  // Second pass: aliases
  for (const field of fieldOptions) {
    if (mappings.some((m) => m.fieldKey === field.key)) continue;

    const aliases = field.aliases || [];
    const csvColumn = csvHeaders.find((h) => {
      const hLower = h.toLowerCase();
      return aliases.some(
        (a) => hLower === a.toLowerCase() || hLower.includes(a.toLowerCase())
      );
    });

    if (csvColumn && !usedCsvColumns.has(csvColumn)) {
      mappings.push({ csvColumn, fieldKey: field.key });
      usedCsvColumns.add(csvColumn);
    }
  }

  // Third pass: partial matches
  for (const field of fieldOptions) {
    if (mappings.some((m) => m.fieldKey === field.key)) continue;

    const csvColumn = csvHeaders.find((h) => {
      const hLower = h.toLowerCase();
      const keyLower = field.key.toLowerCase();
      const labelLower = field.label.toLowerCase();
      return (
        hLower.includes(keyLower) ||
        hLower.includes(labelLower) ||
        keyLower.includes(hLower)
      );
    });

    if (csvColumn && !usedCsvColumns.has(csvColumn)) {
      mappings.push({ csvColumn, fieldKey: field.key });
      usedCsvColumns.add(csvColumn);
    }
  }

  return mappings;
}

/**
 * Validate required fields in CSV data
 */
export function validateRequiredFields(
  rows: CsvRow[],
  mappings: ColumnMapping[],
  requiredFields: Array<{ key: string; label: string; required: boolean }>
): string[] {
  const errors: string[] = [];
  const requiredKeys = requiredFields.filter((f) => f.required).map((f) => f.key);
  const mappedKeys = new Set(mappings.map((m) => m.fieldKey));

  // Check if required fields are mapped
  for (const required of requiredKeys) {
    if (!mappedKeys.has(required)) {
      const field = requiredFields.find((f) => f.key === required);
      errors.push(`Required field "${field?.label || required}" is not mapped`);
    }
  }

  // Check for empty required values in rows
  for (let i = 0; i < Math.min(rows.length, 100); i++) {
    const row = rows[i];
    const mappingForKey = (key: string) => mappings.find((m) => m.fieldKey === key)?.csvColumn;

    for (const required of requiredKeys) {
      const csvColumn = mappingForKey(required);
      if (csvColumn && !row[csvColumn]?.trim()) {
        const field = requiredFields.find((f) => f.key === required);
        errors.push(`Row ${i + 2}: Missing value for "${field?.label || required}"`);
      }
    }
  }

  return errors;
}

/**
 * Transform CSV row to Contact object
 */
export function csvRowToContact(
  row: CsvRow,
  mappings: ColumnMapping[],
  companyMap: Map<string, string> = new Map()
): Omit<Contact, "id" | "created_at" | "updated_at" | "org_id"> {
  const getMappedValue = (fieldKey: string): string => {
    const mapping = mappings.find((m) => m.fieldKey === fieldKey);
    return mapping ? row[mapping.csvColumn] || "" : "";
  };

  return {
    first_name: getMappedValue("first_name"),
    last_name: getMappedValue("last_name"),
    email: getMappedValue("email"),
    phone: getMappedValue("phone"),
    company_id: getMappedValue("company_id") || companyMap.get(getMappedValue("company_name")) || null,
  };
}

/**
 * Transform CSV row to Company object
 */
export function csvRowToCompany(
  row: CsvRow,
  mappings: ColumnMapping[]
): Omit<Company, "id" | "created_at" | "updated_at" | "org_id"> {
  const getMappedValue = (fieldKey: string): string => {
    const mapping = mappings.find((m) => m.fieldKey === fieldKey);
    return mapping ? row[mapping.csvColumn] || "" : "";
  };

  return {
    name: getMappedValue("name"),
    website: getMappedValue("website"),
    phone: getMappedValue("phone"),
    address: getMappedValue("address"),
    industry: getMappedValue("industry"),
  };
}

/**
 * Convert Contact to CSV row
 */
export function contactToCsvRow(
  contact: Contact & { company_name?: string | null }
): CsvRow {
  return {
    "First Name": contact.first_name,
    "Last Name": contact.last_name || "",
    "Email": contact.email || "",
    "Phone": contact.phone || "",
    "Company Name": contact.company_name || "",
  };
}

/**
 * Convert Company to CSV row
 */
export function companyToCsvRow(company: Company): CsvRow {
  return {
    "Company Name": company.name,
    "Website": company.website || "",
    "Phone": company.phone || "",
    "Address": company.address || "",
    "Industry": company.industry || "",
  };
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

/**
 * Read file as text
 */
export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

/**
 * Validate CSV file
 */
export function validateCSVFile(
  file: File,
  maxSizeMB: number = 10,
  allowedExtensions: string[] = ["csv"]
): { valid: boolean; error?: string } {
  const extension = file.name.split(".").pop()?.toLowerCase();
  
  if (!extension || !allowedExtensions.includes(extension)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${allowedExtensions.join(", ")}`,
    };
  }
  
  if (file.size > maxSizeMB * 1024 * 1024) {
    return {
      valid: false,
      error: `File too large. Maximum size: ${maxSizeMB}MB`,
    };
  }
  
  return { valid: true };
}
