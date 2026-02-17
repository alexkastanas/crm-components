# CRM Tags Module

Reusable tags module for CRM Wizard applications.

## Installation

Copy the `tags` folder to your project's components directory.

## Setup

1. **Database**: Run the SQL from `supabase/tags.sql` in your Supabase SQL Editor
2. **Import**: Use the components and hooks from the tags module

## Usage

### Tags Manager (Settings Page)

```tsx
import { TagsManager } from '@/components/tags';
import { useTags } from '@/lib/tags/hooks';

function TagsSettings() {
  const { tags, loading, createTag, updateTag, deleteTag } = useTags(supabase);
  
  return (
    <TagsManager
      tags={tags}
      loading={loading}
      onCreateTag={createTag}
      onUpdateTag={updateTag}
      onDeleteTag={deleteTag}
    />
  );
}
```

### Tag Filter (For Lists)

```tsx
import { TagFilter } from '@/components/tags';
import { useTags } from '@/lib/tags/hooks';

function ContactsList() {
  const { tags } = useTags(supabase);
  const [selectedTags, setSelectedTags] = useState([]);
  
  return (
    <TagFilter
      tags={tags}
      selectedTags={selectedTags}
      onChange={setSelectedTags}
    />
  );
}
```

### Tag Picker (Add to Contact)

```tsx
import { TagPicker } from '@/components/tags';

function ContactForm() {
  const [selectedTags, setSelectedTags] = useState([]);
  
  return (
    <TagPicker
      tags={tags}
      selectedTags={selectedTags}
      onChange={setSelectedTags}
    />
  );
}
```

### Tag Display (Show Tags)

```tsx
import { TagDisplay, TagList } from '@/components/tags';

function ContactRow({ contact }) {
  return (
    <TagDisplay tags={contact.tags} maxDisplay={3} />
  );
}
```

## Components

- **TagsManager** - Full CRUD interface for managing tags
- **TagFilter** - Dropdown filter for selecting multiple tags
- **TagPicker** - Multi-select picker for adding tags to contacts
- **TagDisplay** - Compact tag display with overflow counter
- **TagBadge** - Individual tag badge
- **TagList** - Wrapper for displaying multiple tags

## Types

```typescript
interface Tag {
  id: string;
  name: string;
  color: string;
  org_id: string;
  created_at: string;
}
```

## Design

Uses the Stitch design system with teal (#22D3EE) as the primary color.
