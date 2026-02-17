"use client";

import * as React from "react";
import { ArrowRight, Unlink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CsvRow, ColumnMapping } from "@/lib/import-export/csv-utils";

interface ColumnMappingProps {
  csvHeaders: string[];
  fieldOptions: Array<{
    key: string;
    label: string;
    required?: boolean;
  }>;
  mappings: ColumnMapping[];
  onMappingChange: (mappings: ColumnMapping[]) => void;
  sampleData?: CsvRow[];
  className?: string;
}

export function ColumnMapping({
  csvHeaders,
  fieldOptions,
  mappings,
  onMappingChange,
  sampleData,
  className,
}: ColumnMappingProps) {
  const handleMapColumn = (csvColumn: string, fieldKey: string) => {
    // Remove any existing mapping for this CSV column
    const filteredMappings = mappings.filter((m) => m.csvColumn !== csvColumn);
    
    // If field already mapped to another column, remove that mapping
    const existingFieldMapping = mappings.find((m) => m.fieldKey === fieldKey);
    if (existingFieldMapping) {
      onMappingChange(
        mappings
          .filter((m) => m.fieldKey !== fieldKey)
          .map((m) =>
            m.csvColumn === csvColumn ? { csvColumn, fieldKey } : m
          )
      );
    } else {
      onMappingChange([...filteredMappings, { csvColumn, fieldKey }]);
    }
  };

  const removeMapping = (csvColumn: string) => {
    onMappingChange(mappings.filter((m) => m.csvColumn !== csvColumn));
  };

  const autoMap = () => {
    // Simple auto-mapping based on header name similarity
    const newMappings: ColumnMapping[] = [];
    const usedCsvHeaders = new Set<string>();
    const usedFieldKeys = new Set<string>();

    for (const field of fieldOptions) {
      // Try exact match
      let csvHeader = csvHeaders.find(
        (h) =>
          h.toLowerCase() === field.key.toLowerCase() ||
          h.toLowerCase() === field.label.toLowerCase()
      );

      // Try partial match
      if (!csvHeader) {
        csvHeader = csvHeaders.find(
          (h) =>
            !usedCsvHeaders.has(h) &&
            (h.toLowerCase().includes(field.key.toLowerCase()) ||
              h.toLowerCase().includes(field.label.toLowerCase()) ||
              field.key.toLowerCase().includes(h.toLowerCase()))
        );
      }

      if (csvHeader && !usedCsvHeaders.has(csvHeader)) {
        newMappings.push({ csvColumn: csvHeader, fieldKey: field.key });
        usedCsvHeaders.add(csvHeader);
        usedFieldKeys.add(field.key);
      }
    }

    onMappingChange(newMappings);
  };

  const getMappedFieldKey = (csvColumn: string): string | undefined => {
    return mappings.find((m) => m.csvColumn === csvColumn)?.fieldKey;
  };

  const getSampleValue = (csvColumn: string): string => {
    if (!sampleData || sampleData.length === 0) return "";
    return sampleData[0][csvColumn] || "";
  };

  const unmappedHeaders = csvHeaders.filter((h) => !mappings.some((m) => m.csvColumn === h));

  return (
    <div className={cn("space-y-6", className)}>
      {/* Auto-map button */}
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium">Map Columns</h3>
        <button
          onClick={autoMap}
          className="text-sm text-primary hover:text-primary/80 transition-colors"
        >
          Auto-map columns
        </button>
      </div>

      {/* Mapping interface */}
      <div className="space-y-3">
        {fieldOptions.map((field) => {
          const mappedCsv = mappings.find((m) => m.fieldKey === field.key)?.csvColumn;

          return (
            <div
              key={field.key}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg border transition-colors",
                mappedCsv ? "bg-muted/50 border-primary/20" : "bg-card border-border"
              )}
            >
              {/* Field selector */}
              <div className="w-40">
                <span className="text-sm font-medium">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </span>
              </div>

              <ArrowRight className="w-4 h-4 text-muted-foreground" />

              {/* CSV column selector */}
              <select
                value={mappedCsv || ""}
                onChange={(e) => {
                  if (e.target.value) {
                    handleMapColumn(e.target.value, field.key);
                  } else {
                    removeMapping(mappedCsv!);
                  }
                }}
                className="flex-1 px-3 py-2 text-sm bg-background border rounded-lg outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">-- Select column --</option>
                {unmappedHeaders.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
                {mappedCsv && (
                  <option value={mappedCsv}>
                    {mappedCsv} (currently selected)
                  </option>
                )}
              </select>

              {/* Sample value */}
              {mappedCsv && (
                <div className="w-32 text-xs text-muted-foreground truncate">
                  {getSampleValue(mappedCsv) || <span className="italic">empty</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Unmapped columns info */}
      {unmappedHeaders.length > 0 && (
        <div className="p-4 rounded-lg bg-muted/50 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Unlink className="w-4 h-4" />
            <span className="font-medium">Unmapped columns</span>
          </div>
          <p className="text-muted-foreground">
            These columns will be ignored: {unmappedHeaders.join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}
