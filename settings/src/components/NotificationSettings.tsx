"use client";

import { useState } from "react";
import { useSettings } from "../hooks/use-settings";
import { Switch } from "@/components/ui/switch";
import { Select, SelectOption } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const digestOptions: SelectOption[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "never", label: "Never" },
];

interface NotificationSettingsProps {
  orgId: string;
  onSave?: () => void;
}

export function NotificationSettings({ orgId, onSave }: NotificationSettingsProps) {
  const { settings, updateSettingsBatch, loading } = useSettings(orgId);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    email_notifications: settings.email_notifications ?? true,
    push_notifications: settings.push_notifications ?? true,
    deal_updates: settings.deal_updates ?? true,
    contact_updates: settings.contact_updates ?? true,
    activity_digest: settings.activity_digest || "weekly",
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
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-sm font-medium">Notification Channels</h3>
        
        <Switch
          label="Email Notifications"
          description="Receive notifications via email"
          checked={formData.email_notifications}
          onChange={(e) => setFormData(prev => ({ ...prev, email_notifications: e.target.checked }))}
        />

        <Switch
          label="Push Notifications"
          description="Receive browser push notifications"
          checked={formData.push_notifications}
          onChange={(e) => setFormData(prev => ({ ...prev, push_notifications: e.target.checked }))}
        />
      </div>

      <div className="pt-4 border-t border-border space-y-4">
        <h3 className="text-sm font-medium">Notification Types</h3>
        
        <Switch
          label="Deal Updates"
          description="Get notified about deal changes"
          checked={formData.deal_updates}
          onChange={(e) => setFormData(prev => ({ ...prev, deal_updates: e.target.checked }))}
        />

        <Switch
          label="Contact Updates"
          description="Get notified about contact changes"
          checked={formData.contact_updates}
          onChange={(e) => setFormData(prev => ({ ...prev, contact_updates: e.target.checked }))}
        />
      </div>

      <div className="pt-4 border-t border-border">
        <Select
          label="Activity Digest"
          description="Receive a summary of activities"
          options={digestOptions}
          value={formData.activity_digest}
          onChange={(value) => setFormData(prev => ({ ...prev, activity_digest: value }))}
        />
      </div>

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
