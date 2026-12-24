import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './useAuth'
import { apiGet, apiRequest, clearAccessToken, getAccessToken, setAccessToken } from '../api/client'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getAccessToken()))
  const [initializationError, setInitializationError] = useState('')

  useEffect(() => {
    let active = true
    const token = getAccessToken()

    if (!token) return undefined

    apiGet('/admin/dashboard')
      .then(() => {
        if (active) setUser({ authenticated: true })
      })
      .catch((error) => {
        if (!active) return
        if (error.status !== 401) setInitializationError(error.message || 'Unable to verify your session.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    const handleUnauthorized = () => {
      clearAccessToken()
      setUser(null)
    }
    window.addEventListener('admin:unauthorized', handleUnauthorized)

    return () => {
      active = false
      window.removeEventListener('admin:unauthorized', handleUnauthorized)
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const payload = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
      authenticated: false,
    })
    if (!payload?.access_token) {
      throw new Error('The authentication service did not return an access token.')
    }
    setAccessToken(payload.access_token)
    try {
      await apiGet('/admin/dashboard')
    } catch (error) {
      clearAccessToken()
      throw error
    }
    setUser({ authenticated: true })
    setInitializationError('')
    return { authenticated: true }
  }, [])

  const logout = useCallback(async () => {
    clearAccessToken()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, initializationError, login, logout }),
    [user, isLoading, initializationError, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
