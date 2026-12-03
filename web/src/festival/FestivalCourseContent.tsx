import { Children, isValidElement, useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { Lang } from '../i18n/LanguageContext'
import { getObjectiveByPath } from '../data/objectives'
import { getModuleNav } from '../data/lessons'
import { FestivalDemo } from './FestivalDemo'
import FestivalPresenter from './FestivalPresenter'
import { FestivalLabActivity } from './FestivalLabActivity'
import { isReadingSlug, readingMaterial, type ReadingSlug } from './readingMaterial'
import './festivalReading.css'

const sources: Partial<Record<ReadingSlug, { name: string; url: string }[]>> = {
  unit: [{ name: 'Microsoft Learn · NUnit', url: 'https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-csharp-with-nunit' }],
  integration: [{ name: 'Microsoft Learn · EF Core', url: 'https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy' }],
  'bruno-e2e': [{ name: 'Bruno CLI', url: 'https://docs.usebruno.com/bru-cli/run/overview' }],
  'ci-cd': [{ name: 'GitHub Actions', url: 'https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax' }],
  performance: [{ name: 'PostgreSQL · pg_stat_activity', url: 'https://www.postgresql.org/docs/current/monitoring-stats.html' }, { name: 'Grafana k6', url: 'https://grafana.com/docs/k6/latest/using-k6/thresholds/' }],
  ux: [{ name: 'GOV.UK · Usability testing', url: 'https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing' }, { name: 'W3C · Status messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html' }],
}

const brandAssets: Partial<Record<ReadingSlug, [string, string]>> = {
  unit: ['.NET', '/images/brands/dotnet.svg'],
  integration: ['PostgreSQL', '/images/brands/postgresql.svg'],
  'bruno-e2e': ['Bruno', '/images/brands/bruno.png'],
}

function FestivalReading({ slug, lang, children }: { slug: ReadingSlug; lang: Lang; children?: ReactNode }) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    let id: string
    try { id = decodeURIComponent(hash.slice(1)) } catch { return }
    const target = document.getElementById(id)
    if (!target) return
    const frame = requestAnimationFrame(() => target.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash, lang, slug])

  const da = lang === 'da'
  const page = readingMaterial[slug]
  const objective = getObjectiveByPath('/test/' + slug)
  const nav = getModuleNav('test').items
  const next = nav[nav.findIndex(item => item.slug === slug) + 1]
  const image = slug === 'oversigt' ? '/images/festival-opening.webp' : slug === 'ux' ? '/images/festival-gate.webp' : null
  const alt = slug === 'oversigt'
    ? (da ? 'Alma og Noah ser på hver deres telefon ved festivalens salgsstart.' : 'Alma and Noah look at their phones as festival ticket sales open.')
    : (da ? 'En festivalgæst viser sin telefon ved indgangen.' : 'A festival guest shows a phone at the entrance.')
  const brand = brandAssets[slug]
  return (
    <div className="festival-reading">
      <header className={image ? 'festival-reading__intro festival-reading__intro--photo' : 'festival-reading__intro'}>
        <div className="festival-reading__copy">
          <h1>{page.title[lang]}</h1>
          <p>{page.lead[lang]}</p>
          <div className="festival-reading__actions">
            <FestivalPresenter />
            {image && <a className="festival-reading__skip" href="#billetdemo">
              {da ? 'Prøv billetdemoen' : 'Try the ticket demo'}
              <span aria-hidden="true">↓</span>
            </a>}
          </div>
        </div>
        {image && <img className="festival-reading__photo" src={image} alt={alt} width="1280" height="720" />}
        {brand && <img className="festival-reading__brand" src={brand[1]} alt={brand[0]} />}
      </header>
      {slug === 'oversigt' && <FestivalDemo id="billetdemo" lang={lang} sessionKey="reading-oversigt" />}
      <h2>{page.concept[lang]}</h2>
      {page.explanation.map(paragraph => <p key={paragraph.en}>{paragraph[lang]}</p>)}
      <FestivalLabActivity slug={slug} lang={lang} />
      {slug === 'ux' && <FestivalDemo id="billetdemo" lang={lang} sessionKey="reading-ux" />}
      <section className="festival-reading__exercise">
        <h2>{page.task[lang]}</h2>
        <ol>{page.activity.map(item => <li key={item.en}>{item[lang]}</li>)}</ol>
        <strong>{da ? 'Tegn på læring' : 'Evidence of learning'}</strong>
        <p>{page.evidence[lang]}</p>
      </section>
      {objective && <details className="festival-reading__objective">
        <summary>{objective.level} · {da ? 'Målpind' : 'Learning objective'} #{objective.id}</summary>
        <p>{objective.title[lang]}</p>
      </details>}
      {sources[slug] && <p className="festival-reading__sources">{da ? 'Læs videre hos ' : 'Further reading from '}
        {sources[slug].map(({ name, url }, index) => <span key={url}>{index > 0 && ', '}<a href={url}>{name}</a></span>)}.
      </p>}
      {children}
      {slug !== 'unit' && next && <p className="festival-reading__next">{da ? 'Næste lektion' : 'Next lesson'} · <Link to={next.path}>{next.label[lang]}</Link></p>}
    </div>
  )
}

export function FestivalCourseContent({ slug, lang, children }: { slug: string; lang: Lang; children: ReactNode }) {
  if (!isReadingSlug(slug)) return <>{children}</>
  const theory = Children.toArray(children).filter(child => !isValidElement(child) || child.type !== 'h1')
  return <FestivalReading slug={slug} lang={lang}>{theory}</FestivalReading>
}

export default FestivalCourseContent
