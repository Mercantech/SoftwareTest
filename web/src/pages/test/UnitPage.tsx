import { useCallback, useEffect, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { LessonSlide, LinkedPresentation } from '../../components/PresentMode'
import { useLanguage, type Lang } from '../../i18n/LanguageContext'
import PageDa from './UnitPage.da'
import PageEn from './UnitPage.en'
import { getUnitOrderSlides } from './unitOrderSlides'

export type UnitLessonPresentationProps = {
  slides: readonly LessonSlide[]
  linkedPresentation?: LinkedPresentation
  presentationLinks: ReactNode
}

export default function UnitPage() {
  const { lang } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const requested = new URLSearchParams(location.search).get('present')
  const presentLang = requested === 'da' || requested === 'en' ? requested : null

  useEffect(() => {
    if (!presentLang) return
    // Older builds let browsers reuse the bookmarked lesson without contacting nginx.
    // Refresh that HTML entry while the presentation is already open on its own URL.
    void fetch(location.pathname, { cache: 'reload', headers: { Accept: 'text/html' } })
      .catch(() => { /* An offline presentation can still be viewed. */ })
  }, [presentLang, location.pathname])

  const closeLinked = useCallback(() => {
    if (location.state?.fromUnitLesson) {
      void navigate(-1)
      return
    }
    const remaining = new URLSearchParams(location.search)
    remaining.delete('present')
    void navigate({ pathname: location.pathname, search: remaining.toString(), hash: location.hash }, { replace: true })
  }, [location, navigate])

  function deckLink(language: Lang) {
    const search = new URLSearchParams(location.search)
    search.set('present', language)
    return { pathname: location.pathname, search: search.toString(), hash: location.hash }
  }

  const presentationLinks = (
    <p>
      {lang === 'da' ? 'Åbn oplægget på ' : 'Open the presentation in '}
      <Link to={deckLink('da')} state={{ fromUnitLesson: true }} hrefLang="da">
        {lang === 'da' ? 'dansk' : 'Danish'}
      </Link>
      {lang === 'da' ? ' eller ' : ' or '}
      <Link to={deckLink('en')} state={{ fromUnitLesson: true }} hrefLang="en">
        {lang === 'da' ? 'engelsk' : 'English'}
      </Link>
      {lang === 'da' ? ' (30 minutter).' : ' (30 minutes).'}
    </p>
  )

  const Page = lang === 'da' ? PageDa : PageEn
  const linkedPresentation: LinkedPresentation | undefined = presentLang
    ? { slides: getUnitOrderSlides(presentLang), lang: presentLang, onClose: closeLinked }
    : undefined
  return (
    <Page
      slides={getUnitOrderSlides(lang)}
      linkedPresentation={linkedPresentation}
      presentationLinks={presentationLinks}
    />
  )
}
