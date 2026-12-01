import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError } from '../api'
import { AuthContext, type AuthContextValue, type AuthState } from './AuthContext'

const TOKEN_KEY = 'rebus-web.token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() =>
    localStorage.getItem(TOKEN_KEY) ? { status: 'loading' } : { status: 'anonymous' },
  )

  const sessionExpired = useCallback((token: string) => {
    if (localStorage.getItem(TOKEN_KEY) === token) localStorage.removeItem(TOKEN_KEY)
    setState({ status: 'anonymous' })
  }, [])

  // Restores the session saved by a previous visit.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return
    let cancelled = false
    api
      .me(token)
      .then((user) => {
        if (!cancelled) setState({ status: 'authenticated', token, user })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        if (error instanceof ApiError && error.status === 401) sessionExpired(token)
        // Back unreachable: keep the token, but let the user log in again.
        else setState({ status: 'anonymous' })
      })
    return () => {
      cancelled = true
    }
  }, [sessionExpired])

  const login = useCallback(async (username: string) => {
    const session = await api.login(username)
    localStorage.setItem(TOKEN_KEY, session.token)
    setState({ status: 'authenticated', token: session.token, user: session.user })
  }, [])

  const register = useCallback(async (username: string) => {
    await api.register(username)
  }, [])

  const logout = useCallback(async () => {
    if (state.status !== 'authenticated') return
    // Logging out locally matters more than telling the back.
    await api.logout(state.token).catch(() => undefined)
    sessionExpired(state.token)
  }, [state, sessionExpired])

  const value = useMemo<AuthContextValue>(
    () => ({ state, login, register, logout, sessionExpired }),
    [state, login, register, logout, sessionExpired],
  )
  return <AuthContext value={value}>{children}</AuthContext>
}
