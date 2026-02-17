"use client";

import { useState } from "react";
import { ChevronDown, X, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag as TagType } from "@/lib/tags/types";

interface TagFilterProps {
  tags: TagType[];
  selectedTags: string[];
  onChange: (tagIds: string[]) => void;
  className?: string;
}

export function TagFilter({ tags, selectedTags, onChange, className }: TagFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      onChange(selectedTags.filter((id) => id !== tagId));
    } else {
      onChange([...selectedTags, tagId]);
    }
  };

  const clearFilters = () => {
    onChange([]);
  };

  if (tags.length === 0) {
    return null;
  }

  return (
    <div className={cn("relative", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
          selectedTags.length > 0
            ? "bg-primary/10 text-primary border border-primary/30"
            : "bg-muted text-muted-foreground hover:text-foreground"
        )}
      >
        <Tag className="w-4 h-4" />
        <span>Tags</span>
        {selectedTags.length > 0 && (
          <span className="bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full text-xs">
            {selectedTags.length}
          </span>
        )}
        <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute top-full left-0 mt-2 w-64 card p-2 z-50 shadow-lg">
            <div className="flex items-center justify-between px-2 py-1.5 mb-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Filter by tag
              </span>
              {selectedTags.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-primary hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-colors",
                    selectedTags.includes(tag.id)
                      ? "bg-primary/10"
                      : "hover:bg-muted"
                  )}
                >
                  <div
                    className={cn(
                      "w-4 h-4 rounded border-2 flex items-center justify-center transition-colors",
                      selectedTags.includes(tag.id)
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/30"
                    )}
                    style={{
                      borderColor: selectedTags.includes(tag.id) ? tag.color : undefined,
                      backgroundColor: selectedTags.includes(tag.id) ? tag.color : undefined,
                    }}
                  >
                    {selectedTags.includes(tag.id) && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span className={cn(
                    selectedTags.includes(tag.id) && "font-medium"
                  )}>
                    {tag.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Multi-select Tag Picker for adding tags to contacts
interface TagPickerProps {
  tags: TagType[];
  selectedTags: string[];
  onChange: (tagIds: string[]) => void;
  className?: string;
}

export function TagPicker({ tags, selectedTags, onChange, className }: TagPickerProps) {
  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      onChange(selectedTags.filter((id) => id !== tagId));
    } else {
      onChange([...selectedTags, tagId]);
    }
  };

  if (tags.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No tags available. Create tags in Settings.</p>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-sm font-medium">Tags</label>
      <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-lg min-h-[44px]">
        {tags.length === 0 ? (
          <span className="text-sm text-muted-foreground">No tags available</span>
        ) : (
          tags.map((tag) => {
            const isSelected = selectedTags.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all",
                  isSelected
                    ? "ring-2 ring-offset-1"
                    : "opacity-60 hover:opacity-100"
                )}
                style={{
                  backgroundColor: `${tag.color}20`,
                  color: tag.color,
                  ["--tw-ring-color" as any]: isSelected ? tag.color : undefined,
                } as React.CSSProperties}
              >
                {isSelected && (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {tag.name}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

// Simple tag display for inline use
export function TagDisplay({ 
  tags, 
  maxDisplay = 3,
  className 
}: { 
  tags: TagType[]; 
  maxDisplay?: number;
  className?: string;
}) {
  const displayTags = tags.slice(0, maxDisplay);
  const remaining = tags.length - maxDisplay;

  if (tags.length === 0) {
    return <span className="text-muted-foreground text-sm">No tags</span>;
  }

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {displayTags.map((tag) => (
        <span
          key={tag.id}
          className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium"
          style={{
            backgroundColor: `${tag.color}20`,
            color: tag.color,
          }}
        >
          {tag.name}
        </span>
      ))}
      {remaining > 0 && (
        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
          +{remaining}
        </span>
      )}
    </div>
  );
}
