"use client";

import { useState } from "react";
import { GeneralSettings } from "./GeneralSettings";
import { NotificationSettings } from "./NotificationSettings";
import { ApiKeysManager } from "./ApiKeysManager";
import { cn } from "@/lib/utils";

interface SettingsPageProps {
  orgId: string;
  userId?: string;
  activeTab?: "general" | "notifications" | "api-keys";
  className?: string;
}

const TABS = [
  { id: "general", label: "General" },
  { id: "notifications", label: "Notifications" },
  { id: "api-keys", label: "API Keys" },
] as const;

export function SettingsPage({
  orgId,
  userId,
  activeTab: initialActiveTab,
  className,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<string>(
    initialActiveTab || TABS[0].id
  );

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return <GeneralSettings orgId={orgId} />;
      case "notifications":
        return <NotificationSettings orgId={orgId} />;
      case "api-keys":
        return userId ? (
          <ApiKeysManager orgId={orgId} userId={userId} />
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            User ID required for API key management
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex gap-4" aria-label="Settings tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-1 py-3 text-sm font-medium border-b-2 transition-colors",
                activeTab === tab.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div>{renderContent()}</div>
    </div>
  );
}

export default SettingsPage;
