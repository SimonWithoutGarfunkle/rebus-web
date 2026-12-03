// The only entry point the UI uses to talk to the back.
// Calls the real API (rebus-back); VITE_USE_MOCK=true switches to the in-browser mock.
import { createHttpApi } from './http'
import { createMockApi } from './mock'
import type { RebusApi } from './types'

export const usingMock = import.meta.env.VITE_USE_MOCK === 'true'

// `||` and not `??`: an empty VITE_API_URL= line must fall back to the default too.
const baseUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

export const api: RebusApi = usingMock ? createMockApi() : createHttpApi(baseUrl)

export { ApiError, SENTENCE_MAX_LENGTH } from './types'
export type { HistoryEntry, PlanSegment, RebusApi, RebusResult, RebusSteps, User } from './types'
