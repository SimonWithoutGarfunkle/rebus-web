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

export interface SoundUnit {
  /** IPA, e.g. "ʃa". */
  phonemes: string
  /** Simplified spelling, e.g. "cha". */
  spelling: string
}

export interface PlanSegment {
  kind: 'text' | 'exact' | 'approximate'
  /** Displayed text, for a text segment. */
  text: string | null
  /** Catalogue word pictured, for an image segment. */
  word: string | null
  /** Sentence units covered, as IPA (keys of RebusSteps.units). */
  units: string[]
  /** Units of the pictured word, for an image segment. */
  word_units: string[] | null
  /** e.g. "coda ignorée", "schwa élidé". */
  approximations: string[]
}

export interface RebusSteps {
  phonemes: string[]
  units: SoundUnit[]
  /** Plan with exact sounds only. */
  direct: PlanSegment[]
  /** Plan allowing approximations: the one drawn in the image. */
  approximate: PlanSegment[]
}

export interface RebusResult {
  id: number
  sentence: string
  /** The sentence as read by the engine, when typos were corrected. */
  corrected: string | null
  created_at: string
  /** PNG image as a data URL. */
  image: string
  steps: RebusSteps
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
