'use client'

import { useState } from 'react'
import { ActivityLogEntry, getRecentActivities, formatActivityAction } from '@/lib/activity'
import { cn } from '@/lib/utils'

interface ActivityLogWidgetProps {
  limit?: number
  showHeader?: boolean
  compact?: boolean
  className?: string
}

export function ActivityLogWidget({ 
  limit = 10, 
  showHeader = true,
  compact = false,
  className 
}: ActivityLogWidgetProps) {
  const [activities] = useState<ActivityLogEntry[]>([])
  const [loading] = useState(false)
  const [error] = useState<string | null>(null)

  // Mock data for static dashboard
  const mockActivities = [
    { id: '1', action: 'create', entity_type: 'contact', metadata: { entity_name: 'Sarah Johnson' }, created_at: new Date(Date.now() - 120000).toISOString(), profiles: { full_name: 'John Smith' } },
    { id: '2', action: 'win', entity_type: 'deal', metadata: { entity_name: 'Acme Corp' }, created_at: new Date(Date.now() - 3600000).toISOString(), profiles: { full_name: 'Emily Davis' } },
    { id: '3', action: 'update', entity_type: 'note', metadata: { entity_name: 'John Doe' }, created_at: new Date(Date.now() - 10800000).toISOString(), profiles: { full_name: 'Mike Wilson' } },
    { id: '4', action: 'complete', entity_type: 'task', metadata: { entity_name: 'Follow up with client' }, created_at: new Date(Date.now() - 18000000).toISOString(), profiles: { full_name: 'Sarah Johnson' } },
    { id: '5', action: 'create', entity_type: 'company', metadata: { entity_name: 'TechStart Inc' }, created_at: new Date(Date.now() - 86400000).toISOString(), profiles: { full_name: 'John Smith' } },
  ]

  const displayActivities = activities.length > 0 ? activities : mockActivities

  const formatTime = (createdAt: string) => {
    const date = new Date(createdAt)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString()
  }

  const getUserDisplay = (activity: typeof mockActivities[0]) => {
    if (activity.profiles?.full_name) return activity.profiles.full_name
    return 'Unknown user'
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const formatAction = (action: string, entityType: string) => {
    const actionMap: Record<string, Record<string, string>> = {
      create: { contact: 'added a new contact', company: 'created a new company', deal: 'created a new deal' },
      update: { contact: 'updated contact', company: 'updated company', deal: 'updated deal' },
      win: { deal: 'won deal' },
      complete: { task: 'completed task' },
      note: { note: 'added a note to' },
    }
    return actionMap[action]?.[entityType] || `${action} ${entityType}`
  }

  const getColorForEntity = (entityType: string) => {
    const colors: Record<string, string> = {
      contact: 'blue',
      company: 'green',
      deal: 'orange',
      task: 'purple',
      note: 'gray',
    }
    return colors[entityType] || 'gray'
  }

  return (
    <div className={cn("card", className)}>
      {showHeader && (
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-semibold">Recent Activities</h2>
          <button className="text-sm text-primary hover:underline">View All</button>
        </div>
      )}
      
      <div className="divide-y divide-border">
        {displayActivities.slice(0, limit).map((activity) => (
          <div key={activity.id} className="flex items-start gap-3 p-4">
            <div className={cn(
              "p-2 rounded-lg bg-muted",
              getColorForEntity(activity.entity_type) === 'blue' && "bg-blue-500/10 text-blue-500",
              getColorForEntity(activity.entity_type) === 'green' && "bg-green-500/10 text-green-500",
              getColorForEntity(activity.entity_type) === 'orange' && "bg-orange-500/10 text-orange-500",
              getColorForEntity(activity.entity_type) === 'purple' && "bg-purple-500/10 text-purple-500",
              getColorForEntity(activity.entity_type) === 'gray' && "bg-gray-500/10 text-gray-500"
            )}>
              <span className="text-sm font-medium">
                {activity.profiles?.full_name?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm">
                <span className="font-medium">{getUserDisplay(activity)}</span>{' '}
                <span className="text-muted-foreground">{formatAction(activity.action, activity.entity_type)}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{formatTime(activity.created_at)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
