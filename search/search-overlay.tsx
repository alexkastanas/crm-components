"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, User, Building2, DollarSign, Clock, ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  globalSearch,
  getRecentSearches,
  saveRecentSearch,
  clearRecentSearches,
  highlightText,
  type SearchResult,
} from "./search";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const resultIcons = {
  contact: User,
  company: Building2,
  deal: DollarSign,
};

const resultColors = {
  contact: "text-blue-500 bg-blue-50 dark:bg-blue-950",
  company: "text-purple-500 bg-purple-50 dark:bg-purple-950",
  deal: "text-green-500 bg-green-50 dark:bg-green-950",
};

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load recent searches on mount
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 10);
    } else {
      setQuery("");
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const totalItems = results.length + (query ? 0 : recentSearches.length);

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % totalItems);
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + totalItems) % totalItems);
          break;
        case "Enter":
          e.preventDefault();
          if (selectedIndex < results.length) {
            handleResultClick(results[selectedIndex]);
          } else if (!query && recentSearches[selectedIndex - results.length]) {
            handleRecentClick(recentSearches[selectedIndex - results.length]);
          }
          break;
        case "Escape":
          e.preventDefault();
          onClose();
          break;
      }
    },
    [query, results, recentSearches, selectedIndex, onClose]
  );

  // Perform search
  useEffect(() => {
    const search = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      try {
        const searchResults = await globalSearch(query);
        setResults(searchResults);
        setSelectedIndex(0);
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    const debounce = setTimeout(search, 150);
    return () => clearTimeout(debounce);
  }, [query]);

  const handleResultClick = (result: SearchResult) => {
    saveRecentSearch(query);
    window.location.href = result.url;
    onClose();
  };

  const handleRecentClick = (recentQuery: string) => {
    setQuery(recentQuery);
    saveRecentSearch(recentQuery);
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Search Modal */}
      <div 
        className="relative w-full max-w-2xl mx-4 bg-card rounded-xl shadow-2xl border border-border overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        {/* Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-border">
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          ) : (
            <Search className="w-5 h-5 text-muted-foreground" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search contacts, companies, deals..."
            className="flex-1 ml-3 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground"
            aria-label="Search input"
            aria-autocomplete="list"
            aria-controls="search-results"
          />
          <kbd className="hidden sm:inline-flex h-6 items-center gap-1 rounded border border-border bg-muted px-2 text-xs text-muted-foreground">
            ESC
          </kbd>
          {query && (
            <button
              onClick={() => setQuery("")}
              className="ml-2 p-1 hover:bg-muted rounded"
              aria-label="Clear search"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Results */}
        <div id="search-results" className="max-h-[60vh] overflow-y-auto">
          {query ? (
            // Search results
            results.length > 0 ? (
              <div className="py-2" role="listbox">
                {results.map((result, index) => {
                  const Icon = resultIcons[result.type];
                  const colorClass = resultColors[result.type];
                  const isSelected = index === selectedIndex;

                  return (
                    <button
                      key={`${result.type}-${result.id}`}
                      onClick={() => handleResultClick(result)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                        isSelected ? "bg-muted" : "hover:bg-muted/50"
                      )}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className={cn("p-2 rounded-lg", colorClass)}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-medium text-foreground truncate"
                          dangerouslySetInnerHTML={{
                            __html: highlightText(result.title, query),
                          }}
                        />
                        {result.subtitle && (
                          <p className="text-sm text-muted-foreground truncate">
                            {result.subtitle}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>
            ) : (
              // No results
              <div className="py-12 text-center" role="status">
                <p className="text-muted-foreground">No results found for "{query}"</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Try a different search term
                </p>
              </div>
            )
          ) : (
            // Recent searches
            recentSearches.length > 0 ? (
              <div className="py-2" role="listbox" aria-label="Recent searches">
                <div className="flex items-center justify-between px-4 py-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Recent Searches
                  </p>
                  <button
                    onClick={handleClearRecent}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Clear all
                  </button>
                </div>
                {recentSearches.map((recent, index) => {
                  const isSelected = results.length + index === selectedIndex;
                  return (
                    <button
                      key={recent}
                      onClick={() => handleRecentClick(recent)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-2 text-left transition-colors",
                        isSelected ? "bg-muted" : "hover:bg-muted/50"
                      )}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="flex-1 text-foreground">{recent}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              // Empty state
              <div className="py-12 text-center">
                <Search className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground">Start typing to search</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Search contacts, companies, and deals
                </p>
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-muted/30">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border">↓</kbd>
              to navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border">↵</kbd>
              to select
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" /> Contacts
            </span>
            <span className="flex items-center gap-1">
              <Building2 className="w-3 h-3" /> Companies
            </span>
            <span className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Deals
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
