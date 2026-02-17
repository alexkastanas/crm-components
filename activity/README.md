# Activity Log Component

A lightweight audit trail component for CRM applications.

## Files

- `utils.ts` - Utility functions for logging and fetching activities
- `ActivityLog.tsx` - React component for displaying activity history

## Usage

### Logging Activities

```typescript
import { logActivity } from './utils'

// Simple activity
await logActivity({
  action: 'created',
  entityType: 'contact',
  entityId: 'uuid-here'
})

// Activity with metadata
await logActivity({
  action: 'updated',
  entityType: 'deal',
  entityId: 'uuid-here',
  metadata: {
    oldStatus: 'pending',
    newStatus: 'won',
    amount: 5000
  }
})
```

### Displaying Activity Log

```tsx
import { ActivityLog, ActivityLogCompact } from './ActivityLog'

// Full version
<ActivityLog limit={20} showHeader={true} />

// Compact version for sidebars
<ActivityLogCompact limit={10} />
```

## Supported Actions

- `created` - Entity was created
- `updated` - Entity was modified
- `deleted` - Entity was removed
- `viewed` - Entity was viewed
- `exported` - Entity was exported
- `invited` - User was invited
- `joined` - User joined organization
- `left` - User left organization
- `role_changed` - User role was changed
- `status_changed` - Entity status changed
- `assigned` - Entity was assigned
- `unassigned` - Entity was unassigned

## Database Setup

Run the following SQL in your Supabase project:

```sql
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB DEFAULT '{}',
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activities_org_id ON activities(org_id);
CREATE INDEX idx_activities_user_id ON activities(user_id);
CREATE INDEX idx_activities_entity ON activities(entity_type, entity_id);
CREATE INDEX idx_activities_created_at ON activities(created_at DESC);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_can_view_org_activities" ON activities
  FOR SELECT
  USING (
    org_id IN (SELECT org_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "users_can_insert_own_activities" ON activities
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION log_activity(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
  v_org_id UUID;
  v_activity_id UUID;
BEGIN
  SELECT id, org_id INTO v_user_id, v_org_id
  FROM profiles
  WHERE id = auth.uid();

  IF v_user_id IS NULL THEN
    SELECT id, NULL::UUID INTO v_user_id, v_org_id
    FROM auth.users
    WHERE id = auth.uid();
  END IF;

  INSERT INTO activities (user_id, action, entity_type, entity_id, metadata, org_id)
  VALUES (v_user_id, p_action, p_entity_type, p_entity_id, p_metadata, v_org_id)
  RETURNING id INTO v_activity_id;

  RETURN v_activity_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```
