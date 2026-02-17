"use client";

import { useState } from "react";
import { useSettings } from "../hooks/use-settings";
import { Input } from "@/components/ui/input";
import { Select, SelectOption } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const timezoneOptions: SelectOption[] = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Asia/Shanghai", label: "Shanghai (CST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST)" },
];

const dateFormatOptions: SelectOption[] = [
  { value: "MM/dd/yyyy", label: "MM/DD/YYYY" },
  { value: "dd/MM/yyyy", label: "DD/MM/YYYY" },
  { value: "yyyy-MM-dd", label: "YYYY-MM-DD" },
];

const languageOptions: SelectOption[] = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "zh", label: "Chinese" },
  { value: "ja", label: "Japanese" },
];

interface GeneralSettingsProps {
  orgId: string;
  onSave?: () => void;
}

export function GeneralSettings({ orgId, onSave }: GeneralSettingsProps) {
  const { settings, updateSettingsBatch, loading } = useSettings(orgId);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    org_name: settings.org_name || "",
    timezone: settings.timezone || "UTC",
    date_format: settings.date_format || "MM/dd/yyyy",
    language: settings.language || "en",
  });

  const handleSave = async () => {
    setSaving(true);
    await updateSettingsBatch(formData);
    setSaving(false);
    onSave?.();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Input
        label="Organization Name"
        placeholder="Enter your organization name"
        value={formData.org_name}
        onChange={(e) => setFormData(prev => ({ ...prev, org_name: e.target.value }))}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Timezone"
          options={timezoneOptions}
          value={formData.timezone}
          onChange={(value) => setFormData(prev => ({ ...prev, timezone: value }))}
        />

        <Select
          label="Date Format"
          options={dateFormatOptions}
          value={formData.date_format}
          onChange={(value) => setFormData(prev => ({ ...prev, date_format: value }))}
        />
      </div>

      <Select
        label="Language"
        options={languageOptions}
        value={formData.language}
        onChange={(value) => setFormData(prev => ({ ...prev, language: value }))}
      />

      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-primary mt-4"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
