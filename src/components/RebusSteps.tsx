import { useId, useState } from 'react'
import type { PlanSegment, RebusSteps as Steps } from '../api'

function Plan({ segments, spellings }: { segments: PlanSegment[]; spellings: Map<string, string> }) {
  return (
    <ul className="plan">
      {segments.map((segment, index) => {
        const sound = segment.units.map((unit) => spellings.get(unit) ?? unit).join('')
        const ipa = segment.units.join('.')
        if (segment.kind === 'text') {
          return (
            <li key={index} className="segment text" title={`/${ipa}/`}>
              <strong>{segment.text}</strong>
            </li>
          )
        }
        const approximate = segment.kind === 'approximate'
        return (
          <li key={index} className={`segment ${segment.kind}`}>
            <strong>
              {approximate ? '≈ ' : '🖼 '}
              {segment.word}
            </strong>
            <span>« {sound} »</span>
            {approximate && (
              <small>
                {segment.approximations.join(', ')} : /{ipa}/ ≈ /{segment.word_units?.join('.')}/
              </small>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function RebusSteps({ steps }: { steps: Steps }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const spellings = new Map(steps.units.map((unit) => [unit.phonemes, unit.spelling]))

  return (
    <div className="steps">
      <button
        type="button"
        className="chrome-button alt small"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {open ? '🙈 Cacher les étapes' : '🤔 Je sèche… voir les étapes'}
      </button>

      {open && (
        <div id={panelId} className="steps-panel">
          <ol className="steps-list">
            <li>
              <h3>Phonémisation</h3>
              <p className="hint">Ce que l'ordinateur entend</p>
              <p className="phonemes">{steps.phonemes.join(' ')}</p>
            </li>
            <li>
              <h3>Unités sonores</h3>
              <p className="hint">Les sons découpés en morceaux, et comment chacun s'écrit</p>
              <div className="units">
                <table>
                  <tbody>
                    <tr>
                      {steps.units.map((unit, index) => (
                        <td key={index}>{unit.phonemes}</td>
                      ))}
                    </tr>
                    <tr>
                      {steps.units.map((unit, index) => (
                        <td key={index}>{unit.spelling}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </li>
            <li>
              <h3>Dictionnaire direct</h3>
              <p className="hint">Le rébus avec seulement des mots qui sonnent exactement pareil</p>
              <Plan segments={steps.direct} spellings={spellings} />
            </li>
            <li>
              <h3>Dictionnaire approximatif</h3>
              <p className="hint">Le rébus affiché, avec des mots qui sonnent presque pareil</p>
              <Plan segments={steps.approximate} spellings={spellings} />
            </li>
          </ol>
          <p className="legend">
            <span className="segment exact">image exacte</span>
            <span className="segment approximate">image approximative</span>
            <span className="segment text">texte</span>
          </p>
        </div>
      )}
    </div>
  )
}
