# Settings Module

Reusable settings management for CRM applications.

## Features

- Key-value settings storage
- Organization-scoped settings
- API key management
- Real-time hooks for React

## Structure

```
src/
├── lib/
│   └── settings.ts      # Core settings functions
├── hooks/
│   └── use-settings.ts  # React hooks for settings
└── components/
    ├── SettingsPage.tsx     # Main settings page
    ├── GeneralSettings.tsx  # General settings form
    ├── NotificationSettings.tsx
    └── ApiKeysManager.tsx
```

## Database Setup

Run the SQL migration in `supabase/settings.sql` to create:
- `settings` table
- `api_keys` table
- RLS policies
- Helper functions

## Usage

### Using the Hook

```tsx
import { useSettings, useApiKeys } from '@/hooks/use-settings';

function MyComponent() {
  const orgId = 'org-uuid';
  const { settings, updateSettingsBatch } = useSettings(orgId);
  const { apiKeys, createNewApiKey, revokeKey } = useApiKeys(orgId);

  // Update settings
  await updateSettingsBatch({
    timezone: 'America/New_York',
    email_notifications: true
  });

  // Create API key
  const { key } = await createNewApiKey('My API Key', userId);
}
```

### Direct API Functions

```tsx
import { getSettings, setSetting, updateSettings } from '@/lib/settings';

// Get all settings
const settings = await getSettings(orgId);

// Set single setting
await setSetting('timezone', 'Europe/London', orgId);

// Batch update
await updateSettings({
  timezone: 'Europe/London',
  date_format: 'dd/MM/yyyy'
}, orgId);
```

## Settings Keys

Built-in settings keys:
- `org_name` - Organization name
- `timezone` - Timezone (IANA format)
- `date_format` - Date format
- `language` - Language code
- `email_notifications` - Boolean
- `push_notifications` - Boolean
- `deal_updates` - Boolean
- `contact_updates` - Boolean
- `activity_digest` - 'daily' | 'weekly' | 'never'

## Stack

- Next.js + TypeScript
- Supabase (database + auth)
- Tailwind CSS
