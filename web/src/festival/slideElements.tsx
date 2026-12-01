import { useState, type ReactNode } from 'react'
import type { Lang } from '../i18n/LanguageContext'

export type Translate = (da: string, en: string) => string

export function Steps({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) {
  return <dl className="festival-steps">{rows.map(([label, detail]) => (
    <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
  ))}</dl>
}

export function Scene({ src, alt, children }: { src: string; alt: string; children: ReactNode }) {
  return (
    <div className="festival-slide-scene">
      <img src={src} alt={alt} />
      <div>{children}</div>
    </div>
  )
}

type Choice = { label: string; result: ReactNode }

export function Explore({ prompt, choices, lang }: { prompt: string; choices: Choice[]; lang: Lang }) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="festival-explore">
      <p>{prompt}</p>
      <div role="group" aria-label={prompt}>
        {choices.map((choice, index) => (
          <button key={choice.label} type="button" className="btn btn--ghost" onClick={() => setPicked(index)} aria-pressed={picked === index}>
            {choice.label}
          </button>
        ))}
      </div>
      <div className="festival-explore__result" aria-live="polite">
        {picked === null ? (lang === 'da' ? 'Vælg en mulighed for at se udfaldet.' : 'Choose an option to see the outcome.') : choices[picked].result}
      </div>
    </div>
  )
}
