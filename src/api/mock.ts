// In-browser stand-in for rebus-back, used until the real API is ready.
// It reproduces the API contract and its errors; state lives in localStorage
// so accounts and history survive a page reload.
import {
  ApiError,
  SENTENCE_MAX_LENGTH,
  type HistoryEntry,
  type RebusApi,
  type RebusResult,
  type Session,
  type User,
} from './types'

const STORAGE_KEY = 'rebus-web.mock-db'
const USERNAME_PATTERN = /^[a-z0-9_.-]+$/
const USERNAME_MAX_LENGTH = 32
const LATENCY_MS = 400
const CORRECTIONS: Record<string, string> = { cest: "c'est" }

interface StoredUser extends User {
  token: string | null
}

interface StoredEntry extends HistoryEntry {
  user_id: number
}

interface MockDb {
  nextId: number
  users: StoredUser[]
  history: StoredEntry[]
}

function load(): MockDb {
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw ? (JSON.parse(raw) as MockDb) : { nextId: 1, users: [], history: [] }
}

function save(db: MockDb): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS))

function publicUser({ id, username, created_at }: StoredUser): User {
  return { id, username, created_at }
}

function normalizeUsername(raw: string): string {
  const username = raw.trim().toLowerCase()
  // Same messages as the HTTP client's translation of the back's validation errors.
  if (username.length < 3) {
    throw new ApiError(422, "Le nom d'utilisateur doit faire au moins 3 caractères.")
  }
  if (username.length > USERNAME_MAX_LENGTH) {
    throw new ApiError(
      422,
      `Le nom d'utilisateur doit faire au plus ${USERNAME_MAX_LENGTH} caractères.`,
    )
  }
  if (!USERNAME_PATTERN.test(username)) {
    throw new ApiError(
      422,
      "Le nom d'utilisateur ne peut contenir que des lettres minuscules sans accent, des chiffres, « _ », « . » et « - ».",
    )
  }
  return username
}

function authenticate(db: MockDb, token: string): StoredUser {
  const user = token ? db.users.find((candidate) => candidate.token === token) : undefined
  if (!user) throw new ApiError(401, 'Connexion requise.')
  return user
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g, '')
}

// ---- Fake rebus picture -------------------------------------------------
// The real back returns a PNG composed from its catalogue. Here we draw an
// SVG with random emojis and word fragments: same shape (a data URL), fake content.

const EMOJIS = ['🐱', '🌙', '🎸', '🍕', '🦄', '🚀', '🌵', '🍩', '👑', '🐙', '🎲', '🍒', '⚡', '🦩', '🥑', '🎁']

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function escapeXml(text: string): string {
  return text.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`)
}

function fakeRebusImage(sentence: string): string {
  const words = sentence.split(/[\s']+/).filter(Boolean)
  const cell = 140
  const segments = words.flatMap((word, index) => {
    const parts: string[] = []
    if (index > 0) parts.push('+')
    parts.push(Math.random() < 0.65 ? pick(EMOJIS) : word.slice(0, 4).toUpperCase())
    return parts
  })
  const perLine = 6
  const lines = Math.ceil(segments.length / perLine)
  const width = Math.min(segments.length, perLine) * cell + 40
  const height = lines * cell + 40
  const tiles = segments
    .map((segment, i) => {
      const x = 20 + (i % perLine) * cell + cell / 2
      const y = 20 + Math.floor(i / perLine) * cell + cell / 2
      const isEmoji = /\p{Extended_Pictographic}/u.test(segment)
      const size = isEmoji ? 96 : segment === '+' ? 72 : 48
      return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" font-family="Arial Black, sans-serif" fill="#222">${escapeXml(segment)}</text>`
    })
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#fff"/>${tiles}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

// ---- API ----------------------------------------------------------------

export function createMockApi(): RebusApi {
  return {
    async register(rawUsername) {
      await delay()
      const username = normalizeUsername(rawUsername)
      const db = load()
      if (db.users.some((user) => user.username === username)) {
        throw new ApiError(409, "Ce nom d'utilisateur est déjà pris.")
      }
      const user: StoredUser = {
        id: db.nextId++,
        username,
        created_at: new Date().toISOString(),
        token: null,
      }
      db.users.push(user)
      save(db)
      return publicUser(user)
    },

    async login(rawUsername): Promise<Session> {
      await delay()
      const username = normalizeUsername(rawUsername)
      const db = load()
      const user = db.users.find((candidate) => candidate.username === username)
      if (!user) throw new ApiError(401, 'Utilisateur inconnu.')
      user.token = randomToken()
      save(db)
      return { token: user.token, user: publicUser(user) }
    },

    async logout(token) {
      await delay()
      const db = load()
      authenticate(db, token).token = null
      save(db)
    },

    async me(token) {
      await delay()
      return publicUser(authenticate(load(), token))
    },

    async generate(token, sentence): Promise<RebusResult> {
      await delay()
      const db = load()
      const user = authenticate(db, token)
      if (sentence.trim().length > SENTENCE_MAX_LENGTH) {
        throw new ApiError(422, `La phrase dépasse la limite de ${SENTENCE_MAX_LENGTH} caractères.`)
      }
      const corrected = sentence
        .split(/(\s+)/)
        .map((word) => CORRECTIONS[word.toLowerCase()] ?? word)
        .join('')
      if (!/[\p{L}\p{N}]/u.test(corrected)) {
        throw new ApiError(422, 'La phrase ne contient aucun son prononçable.')
      }
      const entry: StoredEntry = {
        id: db.nextId++,
        user_id: user.id,
        sentence,
        created_at: new Date().toISOString(),
      }
      db.history.push(entry)
      save(db)
      return {
        id: entry.id,
        sentence,
        corrected: corrected === sentence ? null : corrected,
        created_at: entry.created_at,
        image: fakeRebusImage(corrected),
      }
    },

    async history(token, { limit = 50, offset = 0 } = {}) {
      await delay()
      const db = load()
      const user = authenticate(db, token)
      return db.history
        .filter((entry) => entry.user_id === user.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
        .slice(offset, offset + limit)
        .map(({ id, sentence, created_at }) => ({ id, sentence, created_at }))
    },
  }
}
