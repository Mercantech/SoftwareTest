import { useCallback, useEffect, useMemo, type RefObject } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PresentMode from '../components/PresentMode'
import { useLanguage, type Lang } from '../i18n/LanguageContext'
import { getFestivalSlides } from './festivalSlides'
import './festivalSlides.css'

export default function FestivalPresenter({ contentRef }: { contentRef: RefObject<HTMLElement | null> }) {
  const { lang } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const slug = location.pathname.split('/').filter(Boolean).at(-1) ?? 'oversigt'
  const overview = slug === 'oversigt'
  const query = new URLSearchParams(location.search)
  const requested = query.get('present')
  const deckLang = requested === 'da' || requested === 'en' ? requested : null
  const deckId = overview && query.get('deck') === 'festival' ? 'festival' : slug
  const manual = useMemo(() => getFestivalSlides(slug, lang), [slug, lang])
  const linked = useMemo(() => deckLang && getFestivalSlides(deckId, deckLang), [deckId, deckLang])
  const close = useCallback(() => {
    if (location.state?.fromFestivalLesson) {
      void navigate(-1)
      return
    }
    const remaining = new URLSearchParams(location.search)
    remaining.delete('present')
    if (remaining.get('deck') === 'festival') remaining.delete('deck')
    void navigate({ pathname: location.pathname, search: remaining.toString(), hash: location.hash }, { replace: true })
  }, [location, navigate])

  useEffect(() => {
    if (deckLang) void fetch(location.pathname, { cache: 'reload', headers: { Accept: 'text/html' } }).catch(() => undefined)
  }, [deckLang, location.pathname])

  function deckLink(language: Lang, common: boolean) {
    const params = new URLSearchParams(location.search)
    params.set('present', language)
    if (common) params.set('deck', 'festival')
    else params.delete('deck')
    return { pathname: location.pathname, search: params.toString(), hash: location.hash }
  }

  function languages(common: boolean) {
    return (
      <span className="festival-deck-links">
        <Link to={deckLink('da', common)} state={{ fromFestivalLesson: true }} hrefLang="da" lang="da">Dansk</Link>
        <Link to={deckLink('en', common)} state={{ fromFestivalLesson: true }} hrefLang="en" lang="en">English</Link>
      </span>
    )
  }
  return (
    <div className="festival-deck-menu">
      {overview && (
        <div>
          <Link className="btn btn--primary" to={deckLink(lang, true)} state={{ fromFestivalLesson: true }}>
            {lang === 'da' ? 'Fællesoplæg om festivalen' : 'Festival opening presentation'}
          </Link>
          {languages(true)}
        </div>
      )}
      <div>
        {overview && <span>{lang === 'da' ? 'Lektion 1' : 'Lesson 1'}</span>}
        <PresentMode contentRef={contentRef} slides={manual} linkedPresentation={
          deckLang && linked ? { id: deckId, lang: deckLang, slides: linked, onClose: close } : undefined
        } />
        {languages(false)}
      </div>
    </div>
  )
}
