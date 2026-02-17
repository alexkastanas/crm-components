# Dashboard Components

Reusable dashboard widgets for CRM applications.

## Components

### StatsCard
Displays KPI metrics with trend indicators.

```tsx
import { StatsCard } from '@/components/dashboard/stats-card'

<StatsCard
  title="Total Contacts"
  value="2,847"
  change="12% from last month"
  changeType="positive" // 'positive' | 'negative' | 'neutral'
  icon={Users}
  iconColor="blue" // 'blue' | 'green' | 'orange' | 'red' | 'purple'
/>
```

### ActivityLogWidget
Displays recent activities with user avatars and timestamps.

```tsx
import { ActivityLogWidget } from '@/components/activity-log-widget'

<ActivityLogWidget
  limit={10}
  showHeader={true}
  compact={false}
/>
```

### QuickActionsWidget
Common actions displayed as a grid of buttons.

```tsx
import { QuickActionsWidget } from '@/components/quick-actions-widget'

<QuickActionsWidget
  actions={[
    { id: 'add-contact', label: 'Add Contact', icon: UserPlus, color: 'blue', onClick: () => {} }
  ]}
/>
```

### UpcomingEventsWidget
Shows upcoming events with type indicators.

```tsx
import { UpcomingEventsWidget } from '@/components/upcoming-events-widget'

<UpcomingEventsWidget
  events={[
    { id: '1', title: 'Call with Client', time: '2:00 PM', type: 'call', duration: '30 min' }
  ]}
/>
```

## Usage

Import from the main index:

```tsx
import { StatsCard, ActivityLogWidget, QuickActionsWidget, UpcomingEventsWidget } from '@/components/dashboard'
```
