// Mirror of the rebus-back API schemas (see ../rebus-back/src/rebus/api.py).
// Dates travel as ISO 8601 strings.

/** Same limit as the back (engine.py MAX_LENGTH), counted after trimming. */
export const SENTENCE_MAX_LENGTH = 1000

export interface User {
  id: number
  username: string
  created_at: string
}

export interface Session {
  token: string
  user: User
}

export interface RebusResult {
  id: number
  sentence: string
  /** The sentence as read by the engine, when typos were corrected. */
  corrected: string | null
  created_at: string
  /** PNG image as a data URL. */
  image: string
}

export interface HistoryEntry {
  id: number
  sentence: string
  created_at: string
}

export interface HistoryQuery {
  limit?: number
  offset?: number
}

/** Everything the front needs from the back. Real and mock clients implement it. */
export interface RebusApi {
  register(username: string): Promise<User>
  login(username: string): Promise<Session>
  logout(token: string): Promise<void>
  me(token: string): Promise<User>
  generate(token: string, sentence: string): Promise<RebusResult>
  history(token: string, query?: HistoryQuery): Promise<HistoryEntry[]>
}

/** An error returned by the API, with a message ready to show to the user. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}
