import { createClient } from '@supabase/ssr'

export type ActivityAction = 
  | 'created' | 'updated' | 'deleted' | 'viewed' | 'exported'
  | 'invited' | 'joined' | 'left' | 'role_changed'
  | 'status_changed' | 'assigned' | 'unassigned'

export interface ActivityLogEntry {
  id: string
  user_id: string
  action: string
  entity_type: string
  entity_id: string | null
  metadata: Record<string, any>
  org_id: string
  created_at: string
  profiles?: {
    id: string
    full_name: string | null
    email: string | null
    avatar_url: string | null
  }
}

export interface LogActivityParams {
  action: ActivityAction
  entityType: string
  entityId?: string
  metadata?: Record<string, any>
}

/**
 * Log an activity to the audit trail
 * @param params - Activity parameters
 * @returns The activity ID or null on error
 */
export async function logActivity(params: LogActivityParams): Promise<string | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .rpc('log_activity', {
      p_action: params.action,
      p_entity_type: params.entityType,
      p_entity_id: params.entityId ? params.entityId : null,
      p_metadata: params.metadata ? JSON.stringify(params.metadata) : '{}'
    })
    .select('id')
    .single()

  if (error) {
    console.error('Failed to log activity:', error)
    return null
  }

  return data?.id || null
}

/**
 * Fetch recent activities for the current user's organization
 */
export async function getRecentActivities(limit: number = 20): Promise<ActivityLogEntry[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('activities')
    .select(`
      *,
      profiles:user_id (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Failed to fetch activities:', error)
    return []
  }

  return data || []
}

/**
 * Fetch activities for a specific entity
 */
export async function getEntityActivities(
  entityType: string, 
  entityId: string, 
  limit: number = 50
): Promise<ActivityLogEntry[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('activities')
    .select(`
      *,
      profiles:user_id (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Failed to fetch entity activities:', error)
    return []
  }

  return data || []
}

/**
 * Format activity action to human-readable text
 */
export function formatActivityAction(action: string, entityType: string): string {
  const actionMap: Record<string, string> = {
    created: 'created',
    updated: 'updated',
    deleted: 'deleted',
    viewed: 'viewed',
    exported: 'exported',
    invited: 'invited',
    joined: 'joined',
    left: 'left',
    role_changed: 'changed role for',
    status_changed: 'changed status of',
    assigned: 'assigned',
    unassigned: 'unassigned'
  }

  const pastAction = actionMap[action] || action
  return `${pastAction} ${entityType}`
}
