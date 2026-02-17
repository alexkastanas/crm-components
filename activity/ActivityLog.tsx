'use client'

import { useEffect, useState } from 'react'
import { 
  ActivityLogEntry, 
  getRecentActivities, 
  formatActivityAction 
} from './utils'
import { cn } from '@/lib/utils'

interface ActivityLogProps {
  limit?: number
  showHeader?: boolean
  compact?: boolean
}

export function ActivityLog({ 
  limit = 20, 
  showHeader = true,
  compact = false 
}: ActivityLogProps) {
  const [activities, setActivities] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadActivities() {
      try {
        const data = await getRecentActivities(limit)
        setActivities(data)
      } catch (err) {
        setError('Failed to load activities')
      } finally {
        setLoading(false)
      }
    }

    loadActivities()
  }, [limit])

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

  const getUserDisplay = (activity: ActivityLogEntry) => {
    const profile = activity.profiles
    if (profile?.full_name) return profile.full_name
    if (profile?.email) return profile.email.split('@')[0]
    return 'Unknown user'
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (loading) {
    return (
      <div className="activity-log">
        {showHeader && <h3 className="activity-log-header">Recent Activity</h3>}
        <div className="activity-log-loading" role="status" aria-label="Loading activities">
          <div className="activity-spinner" />
          <span>Loading activities...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="activity-log">
        {showHeader && <h3 className="activity-log-header">Recent Activity</h3>}
        <div className="activity-log-error" role="alert">{error}</div>
      </div>
    )
  }

  return (
    <div className="activity-log">
      {showHeader && <h3 className="activity-log-header">Recent Activity</h3>}
      
      {activities.length === 0 ? (
        <div className="activity-log-empty">
          No activities yet
        </div>
      ) : (
        <ul className={cn("activity-list", compact && "compact")} role="list" aria-label="Activity feed">
          {activities.map((activity) => (
            <li key={activity.id} className="activity-item">
              <div className="activity-avatar">
                {activity.profiles?.avatar_url ? (
                  <img 
                    src={activity.profiles.avatar_url} 
                    alt=""
                    className="avatar-image"
                  />
                ) : (
                  <span className="avatar-fallback" aria-hidden="true">
                    {getInitials(getUserDisplay(activity))}
                  </span>
                )}
              </div>
              
              <div className="activity-content">
                <p className="activity-text">
                  <strong>{getUserDisplay(activity)}</strong>{' '}
                  {formatActivityAction(activity.action, activity.entity_type)}
                  {activity.metadata?.entity_name && (
                    <span className="activity-entity">
                      {' "'}{activity.metadata.entity_name}{'"'}
                    </span>
                  )}
                </p>
                {!compact && (
                  <span className="activity-time">
                    {formatTime(activity.created_at)}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <style jsx>{`
        .activity-log {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          overflow: hidden;
        }
        
        .activity-log-header {
          padding: 12px 16px;
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: var(--card-foreground);
          border-bottom: 1px solid var(--border);
          background: var(--muted);
        }
        
        .activity-list {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        
        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
        }
        
        .activity-item:last-child {
          border-bottom: none;
        }
        
        .activity-avatar {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          overflow: hidden;
          background: var(--muted);
        }
        
        .avatar-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .avatar-fallback {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          font-size: 12px;
          font-weight: 600;
          color: var(--muted-foreground);
        }
        
        .activity-content {
          flex: 1;
          min-width: 0;
        }
        
        .activity-text {
          margin: 0;
          font-size: 13px;
          color: var(--card-foreground);
          line-height: 1.4;
        }
        
        .activity-text strong {
          font-weight: 600;
          color: var(--foreground);
        }
        
        .activity-entity {
          color: var(--muted-foreground);
          font-style: italic;
        }
        
        .activity-time {
          display: block;
          margin-top: 2px;
          font-size: 11px;
          color: var(--muted-foreground);
        }
        
        .activity-log-loading,
        .activity-log-error,
        .activity-log-empty {
          padding: 24px 16px;
          text-align: center;
          color: var(--muted-foreground);
          font-size: 13px;
        }
        
        .activity-log-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .activity-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        .activity-log-error {
          color: var(--destructive);
        }
        
        .activity-list.compact .activity-item {
          padding: 8px 12px;
        }
        
        .activity-list.compact .activity-avatar {
          width: 24px;
          height: 24px;
        }
        
        .activity-list.compact .avatar-fallback {
          font-size: 10px;
        }
        
        .activity-list.compact .activity-text {
          font-size: 12px;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

/**
 * Compact version for sidebars or small spaces
 */
export function ActivityLogCompact({ limit = 10 }: { limit?: number }) {
  return <ActivityLog limit={limit} showHeader={true} compact={true} />
}
