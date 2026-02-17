"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectOption } from "@/components/ui/select";
import { 
  User, 
  Mail, 
  Phone, 
  Building2,
  Save,
  X,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ContactFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company_id: string;
}

interface ContactFormProps {
  initialData?: Partial<ContactFormData>;
  companies?: { id: string; name: string }[];
  onSubmit: (data: ContactFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

// Company options for select
const getCompanyOptions = (companies: { id: string; name: string }[] = []): SelectOption[] => [
  { value: "", label: "No Company" },
  ...companies.map((c) => ({ value: c.id, label: c.name })),
];

export function ContactForm({
  initialData,
  companies = [],
  onSubmit,
  onCancel,
  isLoading = false,
}: ContactFormProps) {
  const [formData, setFormData] = useState<ContactFormData>({
    first_name: initialData?.first_name || "",
    last_name: initialData?.last_name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    company_id: initialData?.company_id || "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});

  // Validate form
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ContactFormData, string>> = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }

    if (formData.email && !isValidEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.phone && !isValidPhone(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Helper: Validate email
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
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
    field: keyof ContactFormData,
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
      {/* First Name */}
      <Input
        label="First Name"
        placeholder="Enter first name"
        value={formData.first_name}
        onChange={(e) => handleChange("first_name", e.target.value)}
        error={errors.first_name}
        icon={<User className="w-4 h-4" />}
        iconPosition="left"
        required
      />

      {/* Last Name */}
      <Input
        label="Last Name"
        placeholder="Enter last name"
        value={formData.last_name}
        onChange={(e) => handleChange("last_name", e.target.value)}
        error={errors.last_name}
        icon={<User className="w-4 h-4" />}
        iconPosition="left"
      />

      {/* Email */}
      <Input
        label="Email"
        placeholder="contact@example.com"
        type="email"
        value={formData.email}
        onChange={(e) => handleChange("email", e.target.value)}
        error={errors.email}
        icon={<Mail className="w-4 h-4" />}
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

      {/* Company */}
      <Select
        label="Company"
        placeholder="Select a company"
        options={getCompanyOptions(companies)}
        value={formData.company_id}
        onChange={(value) => handleChange("company_id", value)}
        error={errors.company_id}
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
              Save Contact
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export type { ContactFormProps };
