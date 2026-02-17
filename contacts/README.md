# Contacts Module

Reusable contacts module for CRM Wizard with Supabase integration.

## Files

- `contact-form.tsx` - Reusable contact form component
- `types.ts` - TypeScript type definitions
- `schema.sql` - Supabase table schema with RLS policies

## Usage

### ContactForm Component

```tsx
import { ContactForm } from "@/crm-components/contacts/contact-form";

interface Props {
  initialData?: ContactFormData;
  companies?: { id: string; name: string }[];
  onSubmit: (data: ContactFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

<ContactForm
  initialData={{ first_name: "John", last_name: "Doe" }}
  companies={[{ id: "1", name: "Acme Inc." }]}
  onSubmit={async (data) => {
    // Handle form submission
  }}
  onCancel={() => {
    // Handle cancel
  }}
  isLoading={false}
/>
```

### Supabase Schema

Run the schema in your Supabase SQL editor:

```sql
-- Creates contacts table with RLS policies
\i schema.sql
```

## Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| first_name | TEXT | Yes | Contact's first name |
| last_name | TEXT | No | Contact's last name |
| email | TEXT | No | Contact's email address |
| phone | TEXT | No | Contact's phone number |
| company_id | UUID | No | Foreign key to companies table |
| org_id | UUID | Yes | Organization ID for RLS |

## RLS Policies

- `users_can_view_contacts` - View contacts in your organization
- `users_can_insert_contacts` - Create contacts in your organization
- `users_can_update_contacts` - Update contacts in your organization
- `users_can_delete_contacts` - Delete contacts in your organization
