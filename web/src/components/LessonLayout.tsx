import { useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import type { LessonModule } from '../data/lessons'
import { useLanguage } from '../i18n/LanguageContext'
import { t } from '../i18n/ui'
import PresentMode from './PresentMode'
import LessonSidebar from './LessonSidebar'
import { FestivalCourseContent } from '../festival/FestivalCourseContent'

export default function LessonLayout({ module, children, toc }: {
  module: LessonModule
  children: ReactNode
  toc?: ReactNode
}) {
  const { pathname } = useLocation()
  const { lang } = useLanguage()
  const contentRef = useRef<HTMLElement>(null)

  return (
    <div className={toc ? 'lesson-shell lesson-shell--with-toc' : 'lesson-shell'}>
      <LessonSidebar module={module} />
      <div className="lesson-main-wrap">
        {module !== 'test' && <div className="lesson-toolbar"><PresentMode contentRef={contentRef} /></div>}
        <article ref={contentRef} className="lesson-main lesson prose">
          {module === 'test' ? (
            <FestivalCourseContent slug={pathname.split('/').filter(Boolean).at(-1) ?? ''} lang={lang}>
              {children}
            </FestivalCourseContent>
          ) : children}
        </article>
      </div>
      {toc && <aside className="lesson-toc" aria-label={t(lang, 'tocAria')}>{toc}</aside>}
    </div>
  )
}
