import { useCallback, useEffect, useState } from 'react'
import { api, type HistoryEntry, type RebusResult } from '../api'
import { errorMessage, isUnauthorized } from '../api/errors'
import { useAuth } from '../auth/AuthContext'
import { Generator } from './Generator'
import { History } from './History'

const PAGE_SIZE = 20

// "J'ai lu" and " j'ai  lu" are the same sentence.
function sentenceKey(sentence: string): string {
  return sentence.trim().replace(/\s+/g, ' ').toLowerCase()
}

/** Keeps only the most recent entry of each sentence (entries are newest first). */
function latestPerSentence(entries: HistoryEntry[]): HistoryEntry[] {
  const seen = new Set<string>()
  return entries.filter((entry) => {
    const key = sentenceKey(entry.sentence)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function Dashboard({ token }: { token: string }) {
  const { sessionExpired } = useAuth()

  const [sentence, setSentence] = useState('')
  const [result, setResult] = useState<RebusResult | null>(null)
  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)

  // Rows exactly as the back stores them (duplicates included), newest first:
  // their count is the offset of the next page. Deduplicated only for display.
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)

  const handleError = useCallback(
    (error: unknown, show: (message: string) => void) => {
      if (isUnauthorized(error)) sessionExpired(token)
      else show(errorMessage(error))
    },
    [sessionExpired, token],
  )

  // First page (historyLoading starts true).
  useEffect(() => {
    let cancelled = false
    api
      .history(token, { limit: PAGE_SIZE })
      .then((page) => {
        if (cancelled) return
        setHistory(page)
        setHasMore(page.length === PAGE_SIZE)
      })
      .catch((error: unknown) => {
        if (!cancelled) handleError(error, setHistoryError)
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token, handleError])

  // Loading history and generating never overlap: a rebus saved while a page is
  // in flight would shift the back's rows and break the offset-based paging.
  async function loadMore() {
    if (generating || historyLoading) return
    setHistoryLoading(true)
    setHistoryError(null)
    try {
      const page = await api.history(token, { limit: PAGE_SIZE, offset: history.length })
      setHistory((previous) => [...previous, ...page])
      setHasMore(page.length === PAGE_SIZE)
    } catch (error) {
      handleError(error, setHistoryError)
    } finally {
      setHistoryLoading(false)
    }
  }

  // Leaves the input alone: "Régénérer" must not wipe what the user is typing.
  async function generate(text: string) {
    if (!text.trim() || generating || historyLoading) return
    setGenerating(true)
    setGenerateError(null)
    try {
      const created = await api.generate(token, text)
      setResult(created)
      setHistory((previous) => [
        { id: created.id, sentence: created.sentence, created_at: created.created_at },
        ...previous,
      ])
    } catch (error) {
      handleError(error, setGenerateError)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="dashboard">
      <Generator
        sentence={sentence}
        onSentenceChange={setSentence}
        onGenerate={generate}
        result={result}
        generating={generating}
        disabled={historyLoading}
        error={generateError}
      />
      <History
        entries={latestPerSentence(history)}
        loading={historyLoading}
        error={historyError}
        hasMore={hasMore}
        onLoadMore={() => void loadMore()}
        onReplay={(entry) => {
          setSentence(entry.sentence)
          void generate(entry.sentence)
        }}
        disabled={generating || historyLoading}
      />
    </div>
  )
}
