"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { 
  Mail, 
  User, 
  Building2, 
  Shield, 
  Camera,
  Loader2,
  Check
} from "lucide-react";

export interface ProfileFormData {
  full_name: string;
  email: string;
  avatar_url: string;
  role: string;
  org_id: string;
}

interface ProfileFormProps {
  profile: ProfileFormData;
  onUpdate: (data: ProfileFormData) => Promise<void>;
  isOwnProfile?: boolean;
  organization?: {
    id: string;
    name: string;
  };
}

const roleOptions = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
];

export function ProfileForm({ profile, onUpdate, isOwnProfile = false, organization }: ProfileFormProps) {
  const [formData, setFormData] = useState<ProfileFormData>(profile);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (field: keyof ProfileFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSuccess(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await onUpdate(formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar Section */}
      <div className="flex items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
            {formData.avatar_url ? (
              <img 
                src={formData.avatar_url} 
                alt={formData.full_name || "Profile"} 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-primary" />
            )}
          </div>
          <button
            type="button"
            className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground hover:opacity-90 transition"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>
        <div>
          <h3 className="font-semibold text-lg">{formData.full_name || "Your Profile"}</h3>
          <p className="text-sm text-muted-foreground">
            {isOwnProfile ? "Manage your personal information" : "Update team member information"}
          </p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          value={formData.full_name}
          onChange={(e) => handleChange("full_name", e.target.value)}
          placeholder="Enter your name"
          icon={<User className="w-4 h-4" />}
          disabled={loading}
        />

        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          placeholder="Enter your email"
          icon={<Mail className="w-4 h-4" />}
          disabled={!isOwnProfile}
        />

        {organization && (
          <Input
            label="Organization"
            value={organization.name}
            icon={<Building2 className="w-4 h-4" />}
            disabled
          />
        )}

        <Select
          label="Role"
          value={formData.role}
          onChange={(value) => handleChange("role", value)}
          options={roleOptions}
          icon={<Shield className="w-4 h-4" />}
          disabled={!isOwnProfile && formData.role === "owner"}
        />
      </div>

      {/* Status Messages */}
      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-500/10 text-green-600 rounded-lg">
          <Check className="w-4 h-4" />
          <span className="text-sm">Profile updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-500/10 text-red-600 rounded-lg">
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Submit Button */}
      {isOwnProfile && (
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      )}
    </form>
  );
}
