# Users Module Components

Reusable components for managing users, profiles, and team members in CRM Wizard.

## Installation

Import components from `@/components/users`:

```tsx
import { ProfileForm, TeamList, InviteUserModal, useProfile, useTeam } from "@/components/users";
```

## Components

### ProfileForm

A form for viewing and editing user profile information.

```tsx
<ProfileForm
  profile={profileData}
  onUpdate={handleUpdate}
  isOwnProfile={true}
  organization={{ id: "org-123", name: "My Company" }}
/>
```

**Props:**
- `profile` - Current profile data
- `onUpdate` - Callback when profile is updated
- `isOwnProfile` - Whether this is the current user's profile
- `organization` - Optional organization info

### TeamMemberCard

Displays a single team member with role and actions.

```tsx
<TeamMemberCard
  member={member}
  isCurrentUser={false}
  isAdmin={true}
  onUpdateRole={handleRoleUpdate}
  onRemove={handleRemove}
/>
```

**Props:**
- `member` - Team member data
- `isCurrentUser` - Whether this card is for the current user
- `isAdmin` - Whether current user can manage members
- `onUpdateRole` - Callback when role is changed
- `onRemove` - Callback when member is removed

### TeamList

Displays a list of team members with search, filtering, and stats.

```tsx
<TeamList
  members={members}
  currentUserId={userId}
  isAdmin={isAdmin}
  onUpdateRole={handleRoleUpdate}
  onRemove={handleRemove}
  onInvite={openInviteModal}
/>
```

**Props:**
- `members` - Array of team members
- `currentUserId` - ID of current user
- `isAdmin` - Whether current user has admin privileges
- `onUpdateRole` - Callback when role is updated
- `onRemove` - Callback when member is removed
- `onInvite` - Callback to open invite modal

### InviteUserModal

A modal dialog for inviting new team members.

```tsx
<InviteUserModal
  isOpen={isOpen}
  onClose={closeModal}
  onInvite={sendInvite}
  organizationId="org-123"
/>
```

**Props:**
- `isOpen` - Whether modal is visible
- `onClose` - Callback when modal closes
- `onInvite` - Callback when invite is sent
- `organizationId` - ID of organization

## Hooks

### useProfile()

Hook for managing the current user's profile.

```tsx
const { profile, loading, error, updateProfile, refresh } = useProfile();
```

**Returns:**
- `profile` - Current user's profile or null
- `loading` - Loading state
- `error` - Error message if any
- `updateProfile(data)` - Function to update profile
- `refresh()` - Function to refresh profile data

### useTeam()

Hook for managing team members.

```tsx
const { 
  members, 
  loading, 
  error, 
  isAdmin, 
  currentUserId,
  inviteMember, 
  updateMemberRole, 
  removeMember,
  refresh 
} = useTeam();
```

**Returns:**
- `members` - Array of team members
- `loading` - Loading state
- `error` - Error message if any
- `isAdmin` - Whether current user is admin
- `currentUserId` - Current user's ID
- `inviteMember(email, role)` - Function to invite member
- `updateMemberRole(memberId, role)` - Function to update role
- `removeMember(memberId)` - Function to remove member
- `refresh()` - Function to refresh team data

## Types

All types are exported from the module:

```tsx
import { Profile, UserRole, Organization, Invite } from "@/components/users";
```

### UserRole

```ts
type UserRole = "owner" | "admin" | "member" | "viewer";
```

### Profile

```ts
interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  org_id: string;
  created_at: string;
  updated_at: string;
}
```

## Design System

All components follow the Stitch design system:
- Primary color: `#22D3EE` (teal)
- Uses existing UI components from `@/components/ui`
- Responsive design
- Dark mode ready via CSS variables

## Supabase Schema

Run the `supabase_schema.sql` file to create the required tables:

```bash
psql -f supabase_schema.sql
```

The schema includes:
- `profiles` table with RLS policies
- `organizations` table
- `invites` table for invite system
