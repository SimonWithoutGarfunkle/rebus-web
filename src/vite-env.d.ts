/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" to use the in-browser mock instead of the real API. */
  readonly VITE_USE_MOCK?: string
  /** Base URL of rebus-back, default http://127.0.0.1:8000. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
