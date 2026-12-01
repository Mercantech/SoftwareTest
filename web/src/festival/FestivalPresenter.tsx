import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { SlideDialog } from '../components/PresentMode'
import { useLanguage, type Lang } from '../i18n/LanguageContext'
import { getUnitOrderSlides } from '../pages/test/unitOrderSlides'
import { getFestivalSlides } from './festivalSlides'
import './festivalSlides.css'

export default function FestivalPresenter() {
  const { lang } = useLanguage()
  const da = lang === 'da'
  const location = useLocation()
  const navigate = useNavigate()
  const primaryRef = useRef<HTMLAnchorElement>(null)
  const optionsRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const [menuOpen, setMenuOpen] = useState(false)
  const slug = location.pathname.split('/').filter(Boolean).at(-1) ?? 'oversigt'
  const overview = slug === 'oversigt'
  const query = new URLSearchParams(location.search)
  const requested = query.get('present')
  const deckLang = requested === 'da' || requested === 'en' ? requested : null
  const deckId = overview && query.get('deck') === 'festival' ? 'festival' : slug
  const slides = useMemo(() => {
    if (!deckLang) return []
    return deckId === 'unit' ? getUnitOrderSlides(deckLang) : getFestivalSlides(deckId, deckLang)
  }, [deckId, deckLang])

  const close = useCallback(() => {
    if (location.state?.fromFestivalLesson || location.state?.fromUnitLesson) {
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

  // Forward may enter the presentation while the reader has its menu open.
  useLayoutEffect(() => {
    if (deckLang && panelRef.current?.matches(':popover-open')) {
      panelRef.current.hidePopover()
      optionsRef.current?.focus({ preventScroll: true })
    }
  }, [deckLang])

  // Native popovers dismiss on Escape and outside clicks and escape clipping in the hero.
  useLayoutEffect(() => {
    if (!menuOpen) return
    const panel = panelRef.current
    const button = optionsRef.current
    if (!panel || !button) return
    function positionMenu() {
      if (!panel || !button) return
      const rect = button.getBoundingClientRect()
      const left = Math.max(8, Math.min(rect.left, document.documentElement.clientWidth - panel.offsetWidth - 8))
      const top = rect.bottom + panel.offsetHeight + 8 < window.innerHeight
        ? rect.bottom + 5
        : Math.max(8, rect.top - panel.offsetHeight - 5)
      panel.style.left = left + 'px'
      panel.style.top = top + 'px'
    }
    positionMenu()
    window.addEventListener('resize', positionMenu)
    window.addEventListener('scroll', positionMenu, true)
    return () => {
      window.removeEventListener('resize', positionMenu)
      window.removeEventListener('scroll', positionMenu, true)
    }
  }, [menuOpen])

  function deckLink(language: Lang, common: boolean) {
    const params = new URLSearchParams(location.search)
    params.set('present', language)
    if (common) params.set('deck', 'festival')
    else params.delete('deck')
    return { pathname: location.pathname, search: params.toString(), hash: location.hash }
  }

  function chooseMenuLink(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    panelRef.current?.hidePopover()
    optionsRef.current?.focus({ preventScroll: true })
  }

  function option(language: Lang, common: boolean) {
    const display = language === 'da' ? 'Dansk' : 'English'
    const context = common ? (da ? 'Fællesoplæg' : 'Overview presentation') : (da ? 'Lektionsoplæg' : 'Lesson presentation')
    return (
      <Link to={deckLink(language, common)} state={{ fromFestivalLesson: true }} hrefLang={language}
        aria-label={context + ' · ' + display} onClick={chooseMenuLink}>
        {overview && <span>{context}</span>}
        <span lang={language}>{display}</span>
      </Link>
    )
  }

  const otherLanguage = da ? 'en' : 'da'
  const moreLabel = overview
    ? (da ? 'Flere oplæg' : 'More presentations')
    : (da ? 'Oplægssprog' : 'Presentation language')
  return (
    <div className="festival-deck-actions">
      <Link ref={primaryRef} className="festival-deck-start" to={deckLink(lang, overview)}
        state={{ fromFestivalLesson: true }} hrefLang={lang} aria-haspopup="dialog">
        <span className="festival-deck-play" aria-hidden="true" />
        {overview
          ? (da ? 'Start fællesoplæg' : 'Start overview presentation')
          : (da ? 'Start lektionsoplæg' : 'Start lesson presentation')}
      </Link>
      <button ref={optionsRef} className="festival-deck-more" type="button" popoverTarget={panelId}
        aria-controls={panelId} aria-expanded={menuOpen}>
        {moreLabel}<span aria-hidden="true" />
      </button>
      <div id={panelId} ref={panelRef} popover="auto" className="festival-deck-options"
        role="group" aria-label={moreLabel} onToggle={event => setMenuOpen(event.newState === 'open')}>
        {overview ? <>
          {option(lang, false)}
          {option(otherLanguage, false)}
          {option(otherLanguage, true)}
        </> : <>
          {option('da', false)}
          {option('en', false)}
        </>}
      </div>
      {deckLang && slides.length > 0 && (
        <SlideDialog key={deckId + '/' + deckLang} deck={slides} lang={deckLang} onClose={close} triggerRef={primaryRef} />
      )}
    </div>
  )
}
