import {
  ApiError,
  type HistoryEntry,
  type HistoryQuery,
  type RebusApi,
  type RebusResult,
  type Session,
  type User,
} from './types'

// FastAPI errors: {"detail": "message"} for business errors (already in French),
// {"detail": [{"type", "msg", "loc", "ctx"}, ...]} for request validation
// (Pydantic, in English: translated below).
interface ValidationIssue {
  type: string
  msg: string
  loc: (string | number)[]
  ctx?: { min_length?: number; max_length?: number }
}

type FastApiDetail = string | ValidationIssue[]

const FIELD_NAMES: Record<string, string> = {
  username: "Le nom d'utilisateur",
  sentence: 'La phrase',
}

function translate(issue: ValidationIssue): string {
  const field = FIELD_NAMES[String(issue.loc.at(-1))] ?? 'Une valeur'
  switch (issue.type) {
    case 'string_too_short':
      return `${field} doit faire au moins ${issue.ctx?.min_length} caractères.`
    case 'string_too_long':
      return `${field} doit faire au plus ${issue.ctx?.max_length} caractères.`
    case 'string_pattern_mismatch':
      return `${field} ne peut contenir que des lettres minuscules sans accent, des chiffres, « _ », « . » et « - ».`
    case 'missing':
      return `${field} est obligatoire.`
    default:
      return `${field} est invalide.`
  }
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: FastApiDetail }
    if (typeof body.detail === 'string') return body.detail
    if (Array.isArray(body.detail) && body.detail.length > 0) {
      return [...new Set(body.detail.map(translate))].join(' ')
    }
  } catch {
    // Not JSON: fall through to the generic message.
  }
  return `Erreur ${response.status}`
}

export function createHttpApi(baseUrl: string): RebusApi {
  async function request<T>(
    method: string,
    path: string,
    options: { token?: string; body?: unknown } = {},
  ): Promise<T> {
    const headers: Record<string, string> = {}
    if (options.body !== undefined) headers['Content-Type'] = 'application/json'
    if (options.token) headers.Authorization = `Bearer ${options.token}`

    let response: Response
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      })
    } catch {
      // Also reached on a back crash: FastAPI's 500 responses carry no CORS
      // headers, so the browser rejects them like a network error.
      throw new ApiError(0, "Pas de réponse lisible de l'API : le back est arrêté ou a planté.")
    }
    if (!response.ok) throw new ApiError(response.status, await errorMessage(response))
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  }

  return {
    register: (username) => request<User>('POST', '/users', { body: { username } }),
    login: (username) => request<Session>('POST', '/sessions', { body: { username } }),
    logout: (token) => request<void>('DELETE', '/sessions', { token }),
    me: (token) => request<User>('GET', '/users/me', { token }),
    generate: (token, sentence) =>
      request<RebusResult>('POST', '/rebus', { token, body: { sentence } }),
    history: (token, { limit = 50, offset = 0 }: HistoryQuery = {}) =>
      request<HistoryEntry[]>(
        'GET',
        `/users/me/history?${new URLSearchParams({ limit: String(limit), offset: String(offset) })}`,
        { token },
      ),
  }
}
