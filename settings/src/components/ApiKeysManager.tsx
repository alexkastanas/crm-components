"use client";

import { useState } from "react";
import { useApiKeys } from "../hooks/use-settings";
import { Input } from "@/components/ui/input";
import { 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  AlertTriangle,
  Loader2,
  Key
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ApiKeysManagerProps {
  orgId: string;
  userId: string;
}

export function ApiKeysManager({ orgId, userId }: ApiKeysManagerProps) {
  const { apiKeys, createNewApiKey, revokeKey, loading } = useApiKeys(orgId);
  const [newKeyDialog, setNewKeyDialog] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCreateKey = async () => {
    if (!newKeyName.trim()) return;
    
    const result = await createNewApiKey(newKeyName, userId);
    if (result) {
      setNewKeyValue(result.key);
      setNewKeyName("");
    }
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRevokeKey = async (keyId: string, keyName: string) => {
    if (confirm(`Are you sure you want to revoke "${keyName}"?`)) {
      await revokeKey(keyId);
    }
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">API Keys</h3>
          <p className="text-sm text-muted-foreground">
            Manage keys for external integrations
          </p>
        </div>
        <button
          onClick={() => setNewKeyDialog(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create New Key
        </button>
      </div>

      {/* Keys List */}
      {apiKeys.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
          <Key className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">No API keys created yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {apiKeys.map((apiKey) => (
            <div
              key={apiKey.id}
              className="flex items-center justify-between p-4 bg-muted rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-sm">{apiKey.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {apiKey.prefix}••••••••••••••••••••••••••
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyToClipboard(apiKey.id)}
                  className="p-2 hover:bg-background rounded-lg transition-colors"
                  title="Copy ID"
                >
                  {copiedKey === apiKey.id ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                <button
                  onClick={() => handleRevokeKey(apiKey.id, apiKey.name)}
                  className="p-2 hover:bg-background rounded-lg transition-colors text-accent-red"
                  title="Revoke key"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Security Notice */}
      <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-amber-500">Security Notice</p>
            <p className="text-muted-foreground mt-1">
              Keys are only shown once. Copy and store securely.
            </p>
          </div>
        </div>
      </div>

      {/* New Key Dialog */}
      {newKeyDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md bg-background rounded-lg p-6">
            {newKeyValue ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Key Created</h3>
                    <p className="text-sm text-muted-foreground">
                      Copy now, you won't see it again
                    </p>
                  </div>
                </div>
                
                <div className="p-4 bg-muted rounded-lg font-mono text-sm break-all">
                  {newKeyValue}
                </div>
                
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => copyToClipboard(newKeyValue)}
                    className="btn-primary flex-1"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copiedKey === newKeyValue ? "Copied!" : "Copy"}
                  </button>
                  <button
                    onClick={() => {
                      setNewKeyValue(null);
                      setNewKeyDialog(false);
                    }}
                    className="btn-secondary flex-1"
                  >
                    Done
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className="font-semibold mb-4">Create API Key</h3>
                
                <Input
                  label="Key Name"
                  placeholder="e.g., Production API"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                />
                
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={handleCreateKey}
                    disabled={!newKeyName.trim()}
                    className="btn-primary flex-1"
                  >
                    Create Key
                  </button>
                  <button
                    onClick={() => {
                      setNewKeyDialog(false);
                      setNewKeyName("");
                    }}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
