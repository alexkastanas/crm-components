"use client";

import { useState } from "react";
import { X, Plus, Pencil, Trash2, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag, TAG_COLORS } from "@/lib/tags/types";

interface TagsManagerProps {
  tags: Tag[];
  onCreateTag: (name: string, color: string) => Promise<void>;
  onUpdateTag: (id: string, updates: { name?: string; color?: string }) => Promise<void>;
  onDeleteTag: (id: string) => Promise<void>;
  loading?: boolean;
}

export function TagsManager({
  tags,
  onCreateTag,
  onUpdateTag,
  onDeleteTag,
  loading = false,
}: TagsManagerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0].value);
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!newTagName.trim()) return;
    setSaving(true);
    try {
      await onCreateTag(newTagName.trim(), newTagColor);
      setNewTagName("");
      setNewTagColor(TAG_COLORS[0].value);
      setIsCreating(false);
    } catch (err) {
      console.error("Failed to create tag:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingTag || !editingTag.name.trim()) return;
    setSaving(true);
    try {
      await onUpdateTag(editingTag.id, {
        name: editingTag.name,
        color: editingTag.color,
      });
      setEditingTag(null);
    } catch (err) {
      console.error("Failed to update tag:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tag? It will be removed from all contacts.")) {
      return;
    }
    try {
      await onDeleteTag(id);
    } catch (err) {
      console.error("Failed to delete tag:", err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Tags</h3>
          <p className="text-sm text-muted-foreground">Organize contacts with custom tags</p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="btn-primary flex items-center gap-2"
          disabled={loading}
        >
          <Plus className="w-4 h-4" />
          Add Tag
        </button>
      </div>

      {/* Create Form */}
      {isCreating && (
        <div className="card p-4 space-y-4 border-primary/50">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">New Tag</h4>
            <button
              onClick={() => {
                setIsCreating(false);
                setNewTagName("");
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Tag name"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              className="w-full px-3 py-2 bg-muted rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary/20"
              autoFocus
            />
            
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Color</label>
              <div className="flex flex-wrap gap-2">
                {TAG_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setNewTagColor(color.value)}
                    className={cn(
                      "w-8 h-8 rounded-full transition-transform",
                      newTagColor === color.value && "ring-2 ring-offset-2 ring-primary scale-110"
                    )}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsCreating(false)}
              className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!newTagName.trim() || saving}
              className="btn-primary flex items-center gap-2"
            >
              {saving ? (
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Create
            </button>
          </div>
        </div>
      )}

      {/* Tags List */}
      <div className="space-y-2">
        {loading && tags.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">Loading tags...</div>
        ) : tags.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No tags yet</p>
            <p className="text-sm text-muted-foreground mt-1">Create your first tag to get started</p>
          </div>
        ) : (
          tags.map((tag) => (
            <div
              key={tag.id}
              className="card p-3 flex items-center justify-between"
            >
              {editingTag?.id === tag.id ? (
                <div className="flex-1 flex items-center gap-3">
                  <input
                    type="text"
                    value={editingTag.name}
                    onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                    className="flex-1 px-3 py-1.5 bg-muted rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    autoFocus
                  />
                  <div className="flex gap-1">
                    {TAG_COLORS.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setEditingTag({ ...editingTag, color: color.value })}
                        className={cn(
                          "w-6 h-6 rounded-full transition-transform",
                          editingTag.color === color.value && "ring-2 ring-offset-1 ring-primary"
                        )}
                        style={{ backgroundColor: color.value }}
                      />
                    ))}
                  </div>
                  <button
                    onClick={handleUpdate}
                    disabled={saving || !editingTag.name.trim()}
                    className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingTag(null)}
                    className="p-1.5 text-muted-foreground hover:bg-muted rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="font-medium text-sm">{tag.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingTag(tag)}
                      className="p-1.5 text-muted-foreground hover:bg-muted rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(tag.id)}
                      className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Standalone Tag Badge component for display
export function TagBadge({ tag, onRemove }: { tag: Tag; onRemove?: () => void }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
        onRemove && "pr-1"
      )}
      style={{
        backgroundColor: `${tag.color}20`,
        color: tag.color,
      }}
    >
      {tag.name}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-0.5 hover:bg-black/10 rounded-full p-0.5"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}

// Tag List Display
export function TagList({ tags, onRemove }: { tags: Tag[]; onRemove?: (tagId: string) => void }) {
  if (tags.length === 0) return null;
  
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <TagBadge
          key={tag.id}
          tag={tag}
          onRemove={onRemove ? () => onRemove(tag.id) : undefined}
        />
      ))}
    </div>
  );
}
