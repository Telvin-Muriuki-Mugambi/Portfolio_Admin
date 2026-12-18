import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './useAuth'

class AuthRequestError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'AuthRequestError'
    this.status = status
  }
}

async function authRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  const payload = response.headers.get('content-type')?.includes('application/json')
    ? await response.json()
    : null

  if (!response.ok) {
    throw new AuthRequestError(
      payload?.message || `Authentication request failed (${response.status}).`,
      response.status,
    )
  }

  return payload
}

function getUser(payload) {
  if (!payload?.user) {
    throw new Error('The authentication service did not return a user.')
  }
  return payload.user
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [initializationError, setInitializationError] = useState('')

  useEffect(() => {
    let active = true

    authRequest('/api/auth/session')
      .then((payload) => {
        if (active) setUser(getUser(payload))
      })
      .catch((error) => {
        if (!active) return
        if (error.status !== 401) {
          setInitializationError(error.message || 'Unable to verify your session.')
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const payload = await authRequest('/api/auth/login', {
      method: 'POST',
      body: credentials,
    })
    const authenticatedUser = getUser(payload)
    setUser(authenticatedUser)
    setInitializationError('')
    return authenticatedUser
  }, [])

  const signup = useCallback(async (details) => {
    const payload = await authRequest('/api/auth/signup', {
      method: 'POST',
      body: details,
    })
    const authenticatedUser = getUser(payload)
    setUser(authenticatedUser)
    setInitializationError('')
    return authenticatedUser
  }, [])

  const logout = useCallback(async () => {
    await authRequest('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, initializationError, login, signup, logout }),
    [user, isLoading, initializationError, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
