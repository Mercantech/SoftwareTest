import { useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Lang } from '../i18n/LanguageContext'
import './riskMatrix.css'

export type RiskLevel = 1 | 2 | 3 | 4 | 5
type Position = { likelihood: RiskLevel; impact: RiskLevel }
export type RiskItem = Position & { id: string; title: string; mitigation: string }

type Props = {
  risks: RiskItem[]
  lang: Lang
  storageKey: string
  mitigationLabel: string
  ariaLabel?: string
}

const levels: readonly RiskLevel[] = [1, 2, 3, 4, 5]
const descending = [...levels].reverse()
const bands = [
  { min: 1, max: 5, name: 'low', da: 'Lav', en: 'Low' },
  { min: 6, max: 11, name: 'medium', da: 'Mellem', en: 'Medium' },
  { min: 12, max: 25, name: 'high', da: 'Høj', en: 'High' },
] as const
const bandFor = (score: number) => bands.find(band => score <= band.max) ?? bands[2]
const samePosition = (a: Position, b: Position) => a.likelihood === b.likelihood && a.impact === b.impact
type Work = { selected?: string; edits: Record<string, Position> }

function readWork(key: string, risks: RiskItem[]): Work {
  const work: Work = { edits: {} }
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    for (const { id } of risks) {
      if (id === saved?.selected) work.selected = id
      const value = saved?.edits?.[id]
      if (levels.includes(value?.likelihood) && levels.includes(value?.impact)) {
        work.edits[id] = { likelihood: value.likelihood, impact: value.impact }
      }
    }
  } catch { /* The activity also works without browser storage. */ }
  return work
}

function moveFocus(event: KeyboardEvent<HTMLButtonElement>, likelihood: number, impact: number) {
  switch (event.key) {
    case 'ArrowUp': likelihood++; break
    case 'ArrowDown': likelihood--; break
    case 'ArrowRight': impact++; break
    case 'ArrowLeft': impact--; break
    default: return
  }
  event.preventDefault()
  event.currentTarget.closest('table')?.querySelector<HTMLButtonElement>(
    `[data-likelihood="${likelihood}"][data-impact="${impact}"] .risk-matrix__place`,
  )?.focus()
}

export default function RiskMatrix({ risks, lang, storageKey, mitigationLabel, ariaLabel }: Props) {
  const da = lang === 'da'
  const name = da ? 'Risikomatrice' : 'Risk matrix'
  const likelihoodLabel = da ? 'Sandsynlighed' : 'Likelihood'
  const impactLabel = da ? 'Konsekvens' : 'Impact'
  const titleId = useId()
  const likelihoodButtons = useRef<HTMLDivElement>(null)
  const [work, setWork] = useState(() => readWork(storageKey, risks))
  const placed = risks.map((risk, index) => {
    const position = work.edits[risk.id] ?? risk
    return {
      ...risk, ...position, original: risk, mark: String.fromCharCode(65 + index),
      score: position.likelihood * position.impact,
    }
  })
  const ranked = [...placed].sort((a, b) => b.score - a.score)
  const active = placed.find(risk => risk.id === work.selected) ?? ranked[0]
  const activeBand = active && bandFor(active.score)

  function save(next: Work) {
    setWork(next)
    try { sessionStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* In-memory edits remain available. */ }
  }

  function place(likelihood: RiskLevel, impact: RiskLevel) {
    if (!active) return
    const edits = { ...work.edits, [active.id]: { likelihood, impact } }
    if (samePosition(edits[active.id], active.original)) delete edits[active.id]
    save({ selected: active.id, edits })
  }

  function dial(label: string, axis: keyof Position) {
    return <div className="risk-matrix__field">
      <span>{label}</span>
      <div className="risk-matrix__dial" ref={axis === 'likelihood' ? likelihoodButtons : undefined} role="group" aria-label={label}>
        {levels.map(level => <button key={level} type="button" aria-pressed={active[axis] === level}
          onClick={() => place(axis === 'likelihood' ? level : active.likelihood, axis === 'impact' ? level : active.impact)}>
          {level}
        </button>)}
      </div>
    </div>
  }

  return <section className="risk-matrix" aria-label={ariaLabel || name}>
    <div className="risk-matrix__sheet">
      <div className="risk-matrix__map">
        <h4>{name}</h4>
        <p className="risk-matrix__instruction">{da ? 'Vælg en risiko. Klik på et felt for at flytte den.' : 'Select a risk. Click a square to move it.'}</p>
        <div className="risk-matrix__axis risk-matrix__axis--y"><span aria-hidden="true">↑</span> {likelihoodLabel}</div>
        <table className="risk-matrix__table">
          <caption className="visually-hidden">{da
            ? 'Risikoscore efter sandsynlighed og konsekvens, begge fra 1 til 5. Find et felt med piletasterne og vælg det med Enter.'
            : 'Risk score by likelihood and impact, both from 1 to 5. Use the arrow keys to find a square and press Enter to select it.'}</caption>
          <colgroup><col className="risk-matrix__ticks" /><col span={5} /></colgroup>
          <tbody>
            {descending.map(likelihood => <tr key={likelihood}>
              <th scope="row"><span className="visually-hidden">{likelihoodLabel} </span>{likelihood}</th>
              {levels.map(impact => {
                const score = likelihood * impact
                const here = placed.filter(risk => risk.likelihood === likelihood && risk.impact === impact)
                const selected = !!active && samePosition(active, { likelihood, impact })
                return <td key={impact} className="risk-matrix__cell" data-score={score} data-likelihood={likelihood}
                  data-impact={impact} data-band={bandFor(score).name} data-selected={selected || undefined}>
                  <div className="risk-matrix__square">
                    <button className="risk-matrix__place" type="button" tabIndex={selected ? 0 : -1} disabled={!active}
                      aria-label={`${da ? 'Placér' : 'Place'} ${active?.title ?? ''} · ${likelihoodLabel} ${likelihood}, ${impactLabel} ${impact}, score ${score}`}
                      onKeyDown={e => moveFocus(e, likelihood, impact)} onClick={() => place(likelihood, impact)}>
                      {score}
                    </button>
                    {here.length > 0 && <div className="risk-matrix__markers">
                      {here.map(risk => <button type="button" key={risk.id} tabIndex={-1}
                        className="risk-matrix__marker" aria-label={risk.title} title={risk.title}
                        aria-pressed={risk.id === active?.id} onClick={() => save({ ...work, selected: risk.id })}>{risk.mark}</button>)}
                    </div>}
                  </div>
                </td>
              })}
            </tr>)}
          </tbody>
          <tfoot><tr><td />{levels.map(n => <th key={n} scope="col"><span className="visually-hidden">{impactLabel} </span>{n}</th>)}</tr></tfoot>
        </table>
        <div className="risk-matrix__axis risk-matrix__axis--x">{impactLabel} <span aria-hidden="true">→</span></div>
        <ul className="risk-matrix__legend" aria-label={da ? 'Prioritet efter score' : 'Priority by score'}>
          {bands.map(band => <li key={band.name} data-band={band.name}>
            <i aria-hidden="true" />{band[lang]} <span>{band.min}–{band.max}</span>
          </li>)}
        </ul>
      </div>
      <div className="risk-matrix__ranking">
        <h4>{da ? 'Test i denne rækkefølge' : 'Test in this order'}</h4>
        {ranked.length === 0 && <p>{da ? 'Ingen risici at vurdere.' : 'No risks to assess.'}</p>}
        <ol>{ranked.map(risk => {
          const tied = ranked.filter(other => other.score === risk.score).length > 1
          return <li key={risk.id}>
            <button type="button" className="risk-matrix__pick" aria-pressed={active.id === risk.id}
              onClick={() => save({ ...work, selected: risk.id })}>
              <span className="risk-matrix__key">{risk.mark}</span>
              <span className="risk-matrix__pick-name">{risk.title}
                {tied && <small>{da ? 'Delt placering' : 'Joint rank'}</small>}
              </span>
              <span className="risk-matrix__pick-score" data-band={bandFor(risk.score).name}>
                <span className="visually-hidden">Score </span>{risk.score}
              </span>
            </button>
          </li>
        })}</ol>
      </div>
      {active && <div className="risk-matrix__editor" role="group" aria-labelledby={titleId}>
        <h4 id={titleId}>{da ? 'Vurdér' : 'Assess'} <span>{active.title}</span></h4>
        {dial(likelihoodLabel, 'likelihood')}
        {dial(impactLabel, 'impact')}
        <div className="risk-matrix__result" data-band={activeBand.name} aria-live="polite" aria-atomic="true">
          <span><span className="visually-hidden">{da ? 'Risikoscore ' : 'Risk score '}</span>{active.likelihood} × {active.impact} = <strong>{active.score}</strong></span>
          <b>{activeBand[lang]} {da ? 'prioritet' : 'priority'}</b>
        </div>
        <p className="risk-matrix__check"><strong>{mitigationLabel}</strong> {active.mitigation}</p>
        {!samePosition(active, active.original) && <button className="risk-matrix__reset" type="button"
          onClick={() => {
            place(active.original.likelihood, active.original.impact)
            likelihoodButtons.current?.querySelectorAll('button')[active.original.likelihood - 1]?.focus()
          }}>
          {da ? 'Gendan forslaget' : 'Restore suggested values'} ({active.original.likelihood} × {active.original.impact})
        </button>}
      </div>}
    </div>
  </section>
}
