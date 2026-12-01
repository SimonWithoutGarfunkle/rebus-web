import type { HistoryEntry } from '../api'

interface Props {
  entries: HistoryEntry[]
  loading: boolean
  error: string | null
  hasMore: boolean
  onLoadMore(): void
  onReplay(entry: HistoryEntry): void
  disabled: boolean
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' })

export function History({ entries, loading, error, hasMore, onLoadMore, onReplay, disabled }: Props) {
  return (
    <section className="panel history">
      <h2 className="panel-title">📜 Mon historique 📜</h2>
      {error && <p className="error">⚠ {error}</p>}
      {!loading && !error && entries.length === 0 && (
        <p className="hint">Rien pour l'instant. Lance ton premier rébus !</p>
      )}
      <ul className="history-list">
        {entries.map((entry) => (
          <li key={entry.id}>
            <button
              className="history-item"
              onClick={() => onReplay(entry)}
              disabled={disabled}
              title="Regénérer ce rébus"
            >
              <span className="history-sentence">{entry.sentence}</span>
              <time dateTime={entry.created_at}>{dateFormat.format(new Date(entry.created_at))}</time>
            </button>
          </li>
        ))}
      </ul>
      {loading && <p className="hint blink">Chargement...</p>}
      {hasMore && !loading && (
        <button className="chrome-button small" onClick={onLoadMore} disabled={disabled}>
          ⬇ Plus de souvenirs
        </button>
      )}
    </section>
  )
}
