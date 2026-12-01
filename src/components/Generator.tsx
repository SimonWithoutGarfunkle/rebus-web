import type { FormEvent } from 'react'
import { SENTENCE_MAX_LENGTH, type RebusResult } from '../api'

interface Props {
  sentence: string
  onSentenceChange(sentence: string): void
  onGenerate(sentence: string): void
  result: RebusResult | null
  generating: boolean
  /** Blocks generation without the "in progress" look (e.g. while history loads). */
  disabled: boolean
  error: string | null
}

function downloadName(image: string): string {
  const extension = image.startsWith('data:image/svg') ? 'svg' : 'png'
  return `rebus.${extension}`
}

export function Generator({
  sentence,
  onSentenceChange,
  onGenerate,
  result,
  generating,
  disabled,
  error,
}: Props) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onGenerate(sentence)
  }

  return (
    <section className="panel generator">
      <h2 className="panel-title">
        <span className="spin">🌀</span> Fabrique à rébus <span className="spin reverse">🌀</span>
      </h2>
      <form onSubmit={submit}>
        <label htmlFor="sentence" className="label">
          Écris une phrase (courte, en français)
        </label>
        <input
          id="sentence"
          className="neon-input big"
          value={sentence}
          onChange={(event) => onSentenceChange(event.target.value)}
          placeholder="j'ai lu"
          maxLength={SENTENCE_MAX_LENGTH}
          autoComplete="off"
        />
        <div className="actions">
          <button className="chrome-button" disabled={generating || disabled || !sentence.trim()}>
            {generating ? '⏳ Ça mouline...' : '🔮 GÉNÉRER 🔮'}
          </button>
          <button
            type="button"
            className="chrome-button alt"
            disabled={generating || disabled || !result}
            onClick={() => result && onGenerate(result.sentence)}
            title="Le moteur tire une autre variante au hasard"
          >
            🎰 Régénérer
          </button>
        </div>
      </form>

      {error && <p className="error">⚠ {error}</p>}

      {result && (
        <figure className={generating ? 'rebus-frame loading' : 'rebus-frame'}>
          <img src={result.image} alt={`Rébus de « ${result.sentence} »`} />
          <figcaption>
            {result.corrected && (
              <span className="corrected">
                Lu comme : « <strong>{result.corrected}</strong> »
              </span>
            )}
            <a className="download" href={result.image} download={downloadName(result.image)}>
              💾 Télécharger
            </a>
          </figcaption>
        </figure>
      )}
    </section>
  )
}
