# Search Components

Reusable search module for CRM Wizard.

## Components

### GlobalSearch
A search trigger button with keyboard shortcut support (Cmd+K / Ctrl+K).

```tsx
import { GlobalSearch } from "@/components/search";

<GlobalSearch />
```

### SearchOverlay
The full search modal/overlay with results, recent searches, and keyboard navigation.

```tsx
import { SearchOverlay } from "@/components/search";

<SearchOverlay isOpen={isOpen} onClose={() => setIsOpen(false)} />
```

## Utility Functions

### globalSearch(query, filters?)
Perform a global search across contacts, companies, and deals.

```tsx
import { globalSearch } from "@/lib/search";

const results = await globalSearch("john", { types: ["contact", "company"], limit: 10 });
```

### searchContacts(query, limit?)
Search contacts only.

### searchCompanies(query, limit?)
Search companies only.

### searchDeals(query, limit?)
Search deals only.

### getRecentSearches()
Get recent searches from localStorage.

### saveRecentSearch(query)
Save a search to recent searches.

### clearRecentSearches()
Clear all recent searches.

### highlightText(text, query)
Highlight matching text.

## Usage

### With Keyboard Shortcut

```tsx
"use client";

import { useState, useCallback, useEffect } from "react";
import { GlobalSearch } from "@/components/search";

export function Header() {
  return (
    <header>
      <GlobalSearch />
    </header>
  );
}
```

The search overlay will automatically open with Cmd+K / Ctrl+K.

### Manual Control

```tsx
"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { SearchOverlay } from "@/components/search";

export function Header() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsSearchOpen(true)}>
        <Search className="w-5 h-5" />
      </button>
      
      <SearchOverlay 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </>
  );
}
```

## Supabase Setup

Ensure you have the following tables in your Supabase database:

- `contacts` (id, first_name, last_name, email, job_title, company_id)
- `companies` (id, name, industry)
- `deals` (id, title, value, stage, contact_id, company_id)

The search functions use ILIKE for pattern matching. For better performance with large datasets, consider using Supabase's full-text search (FTS).
