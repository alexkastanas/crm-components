"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { CsvRow, ColumnMapping } from "@/lib/import-export/csv-utils";

interface DataPreviewProps {
  mappings: ColumnMapping[];
  fieldLabels: Record<string, string>;
  sampleData: CsvRow[];
  maxRows?: number;
  className?: string;
}

export function DataPreview({
  mappings,
  fieldLabels,
  sampleData,
  maxRows = 5,
  className,
}: DataPreviewProps) {
  const displayRows = sampleData.slice(0, maxRows);

  // Get the field keys from mappings
  const fieldKeys = mappings.map((m) => m.fieldKey);

  return (
    <div className={cn("overflow-hidden rounded-lg border border-border", className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider w-10">
                #
              </th>
              {fieldKeys.map((key) => (
                <th
                  key={key}
                  className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  {fieldLabels[key] || key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {displayRows.map((row, index) => (
              <tr key={index} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {index + 1}
                </td>
                {fieldKeys.map((key) => {
                  const mapping = mappings.find((m) => m.fieldKey === key);
                  const value = mapping ? row[mapping.csvColumn] || "" : "";
                  const isEmpty = !value;

                  return (
                    <td
                      key={key}
                      className={cn(
                        "px-4 py-3 max-w-[200px] truncate",
                        isEmpty && "text-muted-foreground italic"
                      )}
                      title={value}
                    >
                      {value || "-"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sampleData.length > maxRows && (
        <div className="px-4 py-2 bg-muted/30 text-xs text-muted-foreground border-t border-border">
          Showing {maxRows} of {sampleData.length} rows
        </div>
      )}
    </div>
  );
}
