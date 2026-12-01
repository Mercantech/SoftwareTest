import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { LinkedPresentation } from '../../components/PresentMode'
import { useLanguage } from '../../i18n/LanguageContext'
import PageDa from './UnitPage.da'
import PageEn from './UnitPage.en'
import { unitOrderSlides } from './unitOrderSlides'

export default function UnitPage() {
  const { lang } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const search = new URLSearchParams(location.search)
  const presentDanish = search.get('present') === 'da'

  useEffect(() => {
    if (!presentDanish) return
    // Older builds let browsers reuse the bookmarked lesson without contacting nginx.
    // Refresh that HTML entry while the presentation is already open on its own URL.
    void fetch(location.pathname, { cache: 'reload', headers: { Accept: 'text/html' } })
      .catch(() => { /* An offline presentation can still be viewed. */ })
  }, [presentDanish, location.pathname])

  const closeLinked = useCallback(() => {
    if (location.state?.fromUnitLesson) {
      void navigate(-1)
      return
    }
    const remaining = new URLSearchParams(location.search)
    remaining.delete('present')
    void navigate({ pathname: location.pathname, search: remaining.toString(), hash: location.hash }, { replace: true })
  }, [location, navigate])

  const linkedPresentation: LinkedPresentation | undefined = presentDanish
    ? { slides: unitOrderSlides, lang: 'da', onClose: closeLinked }
    : undefined

  if (lang === 'en') {
    search.set('present', 'da')
    return <PageEn linkedPresentation={linkedPresentation} danishDeckUrl={`${location.pathname}?${search}${location.hash}`} />
  }
  return <PageDa linkedPresentation={linkedPresentation} />
}
