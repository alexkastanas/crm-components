"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectOption } from "@/components/ui/select";
import { 
  Building2, 
  Globe, 
  Phone, 
  MapPin, 
  Briefcase,
  Save,
  X,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface CompanyFormData {
  name: string;
  website: string;
  phone: string;
  address: string;
  industry: string;
}

interface CompanyFormProps {
  initialData?: Partial<CompanyFormData>;
  onSubmit: (data: CompanyFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

// Industry options
const industryOptions: SelectOption[] = [
  { value: "", label: "Select Industry" },
  { value: "Technology", label: "Technology" },
  { value: "Software", label: "Software" },
  { value: "Consulting", label: "Consulting" },
  { value: "Marketing", label: "Marketing" },
  { value: "Finance", label: "Finance" },
  { value: "Manufacturing", label: "Manufacturing" },
  { value: "Healthcare", label: "Healthcare" },
  { value: "Education", label: "Education" },
  { value: "Retail", label: "Retail" },
  { value: "Real Estate", label: "Real Estate" },
  { value: "Other", label: "Other" },
];

export function CompanyForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: CompanyFormProps) {
  const [formData, setFormData] = useState<CompanyFormData>({
    name: initialData?.name || "",
    website: initialData?.website || "",
    phone: initialData?.phone || "",
    address: initialData?.address || "",
    industry: initialData?.industry || "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CompanyFormData, string>>>({});

  // Validate form
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof CompanyFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Company name is required";
    }

    if (formData.website && !isValidUrl(formData.website)) {
      newErrors.website = "Please enter a valid URL";
    }

    if (formData.phone && !isValidPhone(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Helper: Validate URL
  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url.startsWith("http") ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  };

  // Helper: Validate phone
  const isValidPhone = (phone: string): boolean => {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.length >= 7;
  };

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    await onSubmit(formData);
  };

  // Handle input change
  const handleChange = (
    field: keyof CompanyFormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Company Name */}
      <Input
        label="Company Name"
        placeholder="Enter company name"
        value={formData.name}
        onChange={(e) => handleChange("name", e.target.value)}
        error={errors.name}
        icon={<Building2 className="w-4 h-4" />}
        iconPosition="left"
        required
      />

      {/* Website */}
      <Input
        label="Website"
        placeholder="https://example.com"
        value={formData.website}
        onChange={(e) => handleChange("website", e.target.value)}
        error={errors.website}
        icon={<Globe className="w-4 h-4" />}
        iconPosition="left"
      />

      {/* Phone */}
      <Input
        label="Phone"
        placeholder="+1 (555) 123-4567"
        value={formData.phone}
        onChange={(e) => handleChange("phone", e.target.value)}
        error={errors.phone}
        icon={<Phone className="w-4 h-4" />}
        iconPosition="left"
      />

      {/* Industry */}
      <Select
        label="Industry"
        placeholder="Select industry"
        options={industryOptions}
        value={formData.industry}
        onChange={(value) => handleChange("industry", value)}
        error={errors.industry}
      />

      {/* Address */}
      <Textarea
        label="Address"
        placeholder="Enter full address"
        value={formData.address}
        onChange={(e) => handleChange("address", e.target.value)}
        error={errors.address}
        rows={3}
      />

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
            "btn-primary flex items-center gap-2",
            "disabled:opacity-50 disabled:cursor-not-allowed"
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
              Save Company
            </>
          )}
        </button>
      </div>
    </form>
  );
}
