"use client";

import { useState } from "react";
import { DealFormData, PipelineStage } from "./types";
import { 
  DollarSign, 
  User, 
  Building2, 
  Calendar,
  Percent,
  FileText,
  Save,
  X,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
}

interface Company {
  id: string;
  name: string;
}

interface DealFormProps {
  initialData?: Partial<DealFormData>;
  stages: PipelineStage[];
  contacts: Contact[];
  companies: Company[];
  onSubmit: (data: DealFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function DealForm({
  initialData,
  stages,
  contacts,
  companies,
  onSubmit,
  onCancel,
  isLoading = false,
}: DealFormProps) {
  const [formData, setFormData] = useState<DealFormData>({
    name: initialData?.name || "",
    value: initialData?.value || 0,
    stage: initialData?.stage || (stages[0]?.id || ""),
    contact_id: initialData?.contact_id || null,
    company_id: initialData?.company_id || null,
    expected_close_date: initialData?.expected_close_date || "",
    probability: initialData?.probability || 50,
    description: initialData?.description || "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof DealFormData, string>>>({});

  // Validate form
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof DealFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Deal name is required";
    }

    if (formData.value < 0) {
      newErrors.value = "Value cannot be negative";
    }

    if (!formData.stage) {
      newErrors.stage = "Please select a stage";
    }

    if (formData.probability < 0 || formData.probability > 100) {
      newErrors.probability = "Probability must be between 0 and 100";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    await onSubmit(formData);
  };

  // Handle input change
  const handleChange = (
    field: keyof DealFormData,
    value: string | number | null
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Stage options
  const stageOptions = [
    { value: "", label: "Select Stage" },
    ...stages.map((stage) => ({
      value: stage.id,
      label: stage.name,
    })),
  ];

  // Contact options
  const contactOptions = [
    { value: "", label: "Select Contact" },
    ...contacts.map((contact) => ({
      value: contact.id,
      label: `${contact.first_name} ${contact.last_name || ""}`.trim(),
    })),
  ];

  // Company options
  const companyOptions = [
    { value: "", label: "Select Company" },
    ...companies.map((company) => ({
      value: company.id,
      label: company.name,
    })),
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Deal Name */}
      <div>
        <label className="block text-sm font-medium mb-1.5">
          Deal Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="Enter deal name"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          className={cn(
            "w-full px-4 py-2 bg-muted rounded-lg text-sm outline-none",
            "focus:ring-2 focus:ring-primary/20",
            "border border-transparent focus:border-primary/20",
            errors.name && "border-red-500"
          )}
        />
        {errors.name && (
          <p className="text-xs text-red-500 mt-1">{errors.name}</p>
        )}
      </div>

      {/* Deal Value */}
      <div>
        <label className="block text-sm font-medium mb-1.5">
          Deal Value <span className="text-muted-foreground font-normal">(USD)</span>
        </label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="number"
            min="0"
            step="100"
            placeholder="0"
            value={formData.value || ""}
            onChange={(e) => handleChange("value", parseFloat(e.target.value) || 0)}
            className={cn(
              "w-full pl-10 pr-4 py-2 bg-muted rounded-lg text-sm outline-none",
              "focus:ring-2 focus:ring-primary/20",
              "border border-transparent focus:border-primary/20",
              errors.value && "border-red-500"
            )}
          />
        </div>
        {formData.value > 0 && (
          <p className="text-xs text-muted-foreground mt-1">
            {formatCurrency(formData.value)}
          </p>
        )}
        {errors.value && (
          <p className="text-xs text-red-500 mt-1">{errors.value}</p>
        )}
      </div>

      {/* Stage */}
      <div>
        <label className="block text-sm font-medium mb-1.5">
          Stage <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.stage}
          onChange={(e) => handleChange("stage", e.target.value)}
          className={cn(
            "w-full px-4 py-2 bg-muted rounded-lg text-sm outline-none",
            "focus:ring-2 focus:ring-primary/20",
            "border border-transparent focus:border-primary/20",
            errors.stage && "border-red-500"
          )}
        >
          {stageOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.stage && (
          <p className="text-xs text-red-500 mt-1">{errors.stage}</p>
        )}
      </div>

      {/* Company */}
      <div>
        <label className="block text-sm font-medium mb-1.5">Company</label>
        <select
          value={formData.company_id || ""}
          onChange={(e) => handleChange("company_id", e.target.value || null)}
          className={cn(
            "w-full px-4 py-2 bg-muted rounded-lg text-sm outline-none",
            "focus:ring-2 focus:ring-primary/20",
            "border border-transparent focus:border-primary/20"
          )}
        >
          {companyOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Contact */}
      <div>
        <label className="block text-sm font-medium mb-1.5">Contact</label>
        <select
          value={formData.contact_id || ""}
          onChange={(e) => handleChange("contact_id", e.target.value || null)}
          className={cn(
            "w-full px-4 py-2 bg-muted rounded-lg text-sm outline-none",
            "focus:ring-2 focus:ring-primary/20",
            "border border-transparent focus:border-primary/20"
          )}
        >
          {contactOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Expected Close Date */}
      <div>
        <label className="block text-sm font-medium mb-1.5">
          Expected Close Date
        </label>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="date"
            value={formData.expected_close_date}
            onChange={(e) => handleChange("expected_close_date", e.target.value)}
            className={cn(
              "w-full pl-10 pr-4 py-2 bg-muted rounded-lg text-sm outline-none",
              "focus:ring-2 focus:ring-primary/20",
              "border border-transparent focus:border-primary/20"
            )}
          />
        </div>
      </div>

      {/* Probability */}
      <div>
        <label className="block text-sm font-medium mb-1.5">
          Probability <span className="text-muted-foreground font-normal">(%)</span>
        </label>
        <div className="relative">
          <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="number"
            min="0"
            max="100"
            placeholder="50"
            value={formData.probability || ""}
            onChange={(e) => handleChange("probability", parseInt(e.target.value) || 0)}
            className={cn(
              "w-full pl-10 pr-4 py-2 bg-muted rounded-lg text-sm outline-none",
              "focus:ring-2 focus:ring-primary/20",
              "border border-transparent focus:border-primary/20",
              errors.probability && "border-red-500"
            )}
          />
        </div>
        {errors.probability && (
          <p className="text-xs text-red-500 mt-1">{errors.probability}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium mb-1.5">Description</label>
        <textarea
          placeholder="Add notes about this deal..."
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          rows={3}
          className={cn(
            "w-full px-4 py-2 bg-muted rounded-lg text-sm outline-none",
            "focus:ring-2 focus:ring-primary/20",
            "border border-transparent focus:border-primary/20",
            "resize-none"
          )}
        />
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className={cn(
            "px-4 py-2 text-sm font-medium rounded-lg",
            "text-muted-foreground hover:text-foreground",
            "hover:bg-muted transition-colors",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          <span className="flex items-center gap-2">
            <X className="w-4 h-4" />
            Cancel
          </span>
        </button>
        
        <button
          type="submit"
          disabled={isLoading}
          className={cn(
            "px-4 py-2 text-sm font-medium rounded-lg",
            "bg-primary text-primary-foreground hover:bg-primary/90",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "flex items-center gap-2"
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Deal
            </>
          )}
        </button>
      </div>
    </form>
  );
}
