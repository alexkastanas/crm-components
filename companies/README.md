# Companies Module - CRM Wizard

Reusable companies module for CRM Wizard application.

## Components

### `CompanyForm`
A form component for creating and editing company records.

#### Props
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `initialData` | `Partial<CompanyFormData>` | No | Initial form values for editing |
| `onSubmit` | `(data: CompanyFormData) => Promise<void>` | Yes | Callback when form is submitted |
| `onCancel` | `() => void` | Yes | Callback when cancel button is clicked |
| `isLoading` | `boolean` | No | Show loading state (default: false) |

#### CompanyFormData Interface
```typescript
interface CompanyFormData {
  name: string;
  website: string;
  phone: string;
  address: string;
  industry: string;
}
```

## Usage

### In a Next.js Page
```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CompanyForm } from "@/components/companies/company-form";

export default function NewCompanyPage() {
  const router = useRouter();
  
  const handleSubmit = async (data: CompanyFormData) => {
    // Submit to Supabase or API
    await fetch("/api/companies", {
      method: "POST",
      body: JSON.stringify(data),
    });
    router.push("/companies");
  };
  
  return (
    <CompanyForm
      onSubmit={handleSubmit}
      onCancel={() => router.push("/companies")}
    />
  );
}
```

## Database Schema

Run `schema.sql` in your Supabase SQL Editor to create:
- `companies` table with RLS policies
- Indexes for performance

## Design System

Follows Stitch design system:
- **Primary color**: `#22D3EE` (teal)
- **Sidebar**: `#1E293B` (dark)
- Uses existing UI components from `src/components/ui/`

## Files

```
crm-components/companies/
├── index.ts          # Exports
├── company-form.tsx  # Form component
└── schema.sql        # Database schema
```
