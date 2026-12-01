import { createContext, useContext } from 'react'
import type { User } from '../api'

export type AuthState =
  | { status: 'loading' }
  | { status: 'anonymous' }
  | { status: 'authenticated'; token: string; user: User }

export interface AuthContextValue {
  state: AuthState
  login(username: string): Promise<void>
  /** Creates the account only: logging in is a separate step. */
  register(username: string): Promise<void>
  logout(): Promise<void>
  /**
   * Called when the API rejects `token` (expired or revoked session). Forgets
   * the stored token only if it is still that one: another tab may have
   * stored a newer, valid token since.
   */
  sessionExpired(token: string): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}
