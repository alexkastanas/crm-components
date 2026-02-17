import { createClient } from '@/lib/supabase/client'

export interface Setting {
  id: string
  key: string
  value: string | null
  org_id: string
  created_at: string
  updated_at: string
}

export interface Settings {
  // General settings
  org_name?: string
  timezone?: string
  date_format?: string
  language?: string
  
  // Notification settings
  email_notifications?: boolean
  push_notifications?: boolean
  deal_updates?: boolean
  contact_updates?: boolean
  activity_digest?: 'daily' | 'weekly' | 'never'
  
  // API Keys (stored separately)
  api_keys?: ApiKey[]
}

export interface ApiKey {
  id: string
  name: string
  prefix: string
  org_id: string
  created_by: string | null
  last_used_at: string | null
  expires_at: string | null
  revoked_at: string | null
  created_at: string
}

const SETTINGS_KEYS = {
  ORG_NAME: 'org_name',
  TIMEZONE: 'timezone',
  DATE_FORMAT: 'date_format',
  LANGUAGE: 'language',
  EMAIL_NOTIFICATIONS: 'email_notifications',
  PUSH_NOTIFICATIONS: 'push_notifications',
  DEAL_UPDATES: 'deal_updates',
  CONTACT_UPDATES: 'contact_updates',
  ACTIVITY_DIGEST: 'activity_digest',
} as const

/**
 * Fetch all settings for an organization
 */
export async function getSettings(orgId: string): Promise<Partial<Settings>> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('settings')
    .select('key, value')
    .eq('org_id', orgId)

  if (error) {
    console.error('Failed to fetch settings:', error)
    return {}
  }

  const settings: Partial<Settings> = {}
  
  for (const row of data || []) {
    switch (row.key) {
      case SETTINGS_KEYS.ORG_NAME:
        settings.org_name = row.value || undefined
        break
      case SETTINGS_KEYS.TIMEZONE:
        settings.timezone = row.value || 'UTC'
        break
      case SETTINGS_KEYS.DATE_FORMAT:
        settings.date_format = row.value || 'MM/dd/yyyy'
        break
      case SETTINGS_KEYS.LANGUAGE:
        settings.language = row.value || 'en'
        break
      case SETTINGS_KEYS.EMAIL_NOTIFICATIONS:
        settings.email_notifications = row.value === 'true'
        break
      case SETTINGS_KEYS.PUSH_NOTIFICATIONS:
        settings.push_notifications = row.value === 'true'
        break
      case SETTINGS_KEYS.DEAL_UPDATES:
        settings.deal_updates = row.value === 'true'
        break
      case SETTINGS_KEYS.CONTACT_UPDATES:
        settings.contact_updates = row.value === 'true'
        break
      case SETTINGS_KEYS.ACTIVITY_DIGEST:
        settings.activity_digest = (row.value as 'daily' | 'weekly' | 'never') || 'weekly'
        break
    }
  }

  return settings
}

/**
 * Fetch a single setting value
 */
export async function getSetting(key: string, orgId: string): Promise<string | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', key)
    .eq('org_id', orgId)
    .single()

  if (error) {
    console.error(`Failed to fetch setting ${key}:`, error)
    return null
  }

  return data?.value || null
}

/**
 * Set a setting value
 */
export async function setSetting(
  key: string, 
  value: string, 
  orgId: string
): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase
    .from('settings')
    .upsert({
      key,
      value,
      org_id: orgId,
      updated_at: new Date().toISOString()
    }, {
      onConflict: 'key,org_id'
    })

  if (error) {
    console.error(`Failed to set setting ${key}:`, error)
    return false
  }

  return true
}

/**
 * Delete a setting
 */
export async function deleteSetting(key: string, orgId: string): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase
    .from('settings')
    .delete()
    .eq('key', key)
    .eq('org_id', orgId)

  if (error) {
    console.error(`Failed to delete setting ${key}:`, error)
    return false
  }

  return true
}

/**
 * Update multiple settings at once
 */
export async function updateSettings(
  updates: Partial<Settings>, 
  orgId: string
): Promise<boolean> {
  const supabase = createClient()

  const settingsToUpsert = []

  if (updates.org_name !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.ORG_NAME, value: updates.org_name, org_id: orgId })
  }
  if (updates.timezone !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.TIMEZONE, value: updates.timezone, org_id: orgId })
  }
  if (updates.date_format !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.DATE_FORMAT, value: updates.date_format, org_id: orgId })
  }
  if (updates.language !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.LANGUAGE, value: updates.language, org_id: orgId })
  }
  if (updates.email_notifications !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.EMAIL_NOTIFICATIONS, value: String(updates.email_notifications), org_id: orgId })
  }
  if (updates.push_notifications !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.PUSH_NOTIFICATIONS, value: String(updates.push_notifications), org_id: orgId })
  }
  if (updates.deal_updates !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.DEAL_UPDATES, value: String(updates.deal_updates), org_id: orgId })
  }
  if (updates.contact_updates !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.CONTACT_UPDATES, value: String(updates.contact_updates), org_id: orgId })
  }
  if (updates.activity_digest !== undefined) {
    settingsToUpsert.push({ key: SETTINGS_KEYS.ACTIVITY_DIGEST, value: updates.activity_digest, org_id: orgId })
  }

  if (settingsToUpsert.length === 0) return true

  const { error } = await supabase
    .from('settings')
    .upsert(settingsToUpsert, {
      onConflict: 'key,org_id'
    })

  if (error) {
    console.error('Failed to update settings:', error)
    return false
  }

  return true
}

// ============================================
// API Keys Functions
// ============================================

/**
 * Fetch all API keys for an organization
 */
export async function getApiKeys(orgId: string): Promise<ApiKey[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('api_keys')
    .select('*')
    .eq('org_id', orgId)
    .is('revoked_at', null)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch API keys:', error)
    return []
  }

  return data || []
}

/**
 * Create a new API key
 */
export async function createApiKey(
  name: string, 
  orgId: string, 
  userId: string,
  expiresAt?: Date
): Promise<{ key: string; apiKey: ApiKey } | null> {
  const supabase = createClient()

  const plainKey = `crm_${generateSecureToken(32)}`
  const keyHash = await hashKey(plainKey)
  const prefix = plainKey.substring(0, 12) + '...'

  const { data, error } = await supabase
    .from('api_keys')
    .insert({
      name,
      key_hash: keyHash,
      prefix,
      org_id: orgId,
      created_by: userId,
      expires_at: expiresAt?.toISOString() || null
    })
    .select('*')
    .single()

  if (error) {
    console.error('Failed to create API key:', error)
    return null
  }

  return { key: plainKey, apiKey: data }
}

/**
 * Revoke an API key
 */
export async function revokeApiKey(keyId: string, orgId: string): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase
    .from('api_keys')
    .update({ 
      revoked_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('id', keyId)
    .eq('org_id', orgId)

  if (error) {
    console.error('Failed to revoke API key:', error)
    return false
  }

  return true
}

/**
 * Update API key last used timestamp
 */
export async function updateApiKeyLastUsed(keyId: string): Promise<void> {
  const supabase = createClient()

  await supabase
    .from('api_keys')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', keyId)
}

function generateSecureToken(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  const array = new Uint8Array(length)
  crypto.getRandomValues(array)
  for (let i = 0; i < length; i++) {
    result += chars[array[i] % chars.length]
  }
  return result
}

async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(key)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

export { SETTINGS_KEYS }
