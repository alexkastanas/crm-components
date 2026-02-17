import { useState, useEffect, useCallback } from 'react'
import { 
  getSettings, 
  setSetting, 
  updateSettings, 
  getApiKeys, 
  createApiKey, 
  revokeApiKey,
  Settings,
  ApiKey
} from '../lib/settings'

export function useSettings(orgId: string | null) {
  const [settings, setSettings] = useState<Partial<Settings>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orgId) {
      setSettings({})
      setLoading(false)
      return
    }

    const currentOrgId = orgId // Capture for async callback

    async function fetchSettings() {
      try {
        setLoading(true)
        const data = await getSettings(currentOrgId)
        setSettings(data)
        setError(null)
      } catch (err) {
        console.error('Failed to load settings:', err)
        setError('Failed to load settings')
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [orgId])

  const updateSetting = useCallback(async (key: string, value: string) => {
    if (!orgId) return false
    
    const success = await setSetting(key, value, orgId)
    if (success) {
      setSettings(prev => {
        const newSettings = { ...prev }
        switch (key) {
          case 'org_name':
            newSettings.org_name = value
            break
          case 'timezone':
            newSettings.timezone = value
            break
          case 'date_format':
            newSettings.date_format = value
            break
          case 'language':
            newSettings.language = value
            break
          case 'email_notifications':
            newSettings.email_notifications = value === 'true'
            break
          case 'push_notifications':
            newSettings.push_notifications = value === 'true'
            break
          case 'deal_updates':
            newSettings.deal_updates = value === 'true'
            break
          case 'contact_updates':
            newSettings.contact_updates = value === 'true'
            break
          case 'activity_digest':
            newSettings.activity_digest = value as 'daily' | 'weekly' | 'never'
            break
        }
        return newSettings
      })
    }
    return success
  }, [orgId])

  const updateSettingsBatch = useCallback(async (updates: Partial<Settings>) => {
    if (!orgId) return false
    
    const success = await updateSettings(updates, orgId)
    if (success) {
      setSettings(prev => ({ ...prev, ...updates }))
    }
    return success
  }, [orgId])

  return {
    settings,
    loading,
    error,
    updateSetting,
    updateSettingsBatch,
    refreshSettings: () => orgId && getSettings(orgId).then(setSettings)
  }
}

export function useApiKeys(orgId: string | null) {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orgId) {
      setApiKeys([])
      setLoading(false)
      return
    }

    const currentOrgId = orgId // Capture for async callback

    async function fetchApiKeys() {
      try {
        setLoading(true)
        const data = await getApiKeys(currentOrgId)
        setApiKeys(data)
        setError(null)
      } catch (err) {
        console.error('Failed to load API keys:', err)
        setError('Failed to load API keys')
      } finally {
        setLoading(false)
      }
    }

    fetchApiKeys()
  }, [orgId])

  const createNewApiKey = useCallback(async (
    name: string, 
    userId: string,
    expiresAt?: Date
  ): Promise<{ key: string } | null> => {
    if (!orgId) return null
    
    const result = await createApiKey(name, orgId, userId, expiresAt)
    if (result) {
      setApiKeys(prev => [result.apiKey, ...prev])
    }
    return result ? { key: result.key } : null
  }, [orgId])

  const revokeKey = useCallback(async (keyId: string) => {
    if (!orgId) return false
    
    const success = await revokeApiKey(keyId, orgId)
    if (success) {
      setApiKeys(prev => prev.filter(k => k.id !== keyId))
    }
    return success
  }, [orgId])

  return {
    apiKeys,
    loading,
    error,
    createNewApiKey,
    revokeKey,
    refreshApiKeys: () => orgId && getApiKeys(orgId).then(setApiKeys)
  }
}
