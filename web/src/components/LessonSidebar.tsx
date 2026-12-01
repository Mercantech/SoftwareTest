import { useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getModuleNav, type LessonModule } from '../data/lessons'
import { getObjectiveByPath } from '../data/objectives'
import { useLanguage } from '../i18n/LanguageContext'
import { t } from '../i18n/ui'
import './LessonSidebar.css'

export default function LessonSidebar({ module }: { module: LessonModule }) {
  const { lang } = useLanguage()
  const { pathname } = useLocation()
  const section = getModuleNav(module)
  const current = section.items.find(item => item.path === pathname.replace(/\/$/, ''))
  const [expanded, setExpanded] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const sectionName = section.title[lang]
  const currentLabel = current?.label[lang] ?? sectionName
  const switchLabel = lang === 'da' ? 'Vælg lektion' : 'Choose lesson'

  return (
    <nav
      className="lesson-rail"
      aria-label={t(lang, 'sidebarAria')}
      onKeyDown={event => {
        if (event.key === 'Escape' && expanded && toggle.current?.offsetWidth) {
          event.preventDefault()
          setExpanded(false)
          toggle.current.focus()
        }
      }}
    >
      <h2 className="lesson-rail__heading">{sectionName}</h2>
      <button
        ref={toggle}
        type="button"
        className="lesson-rail__toggle"
        aria-label={`${switchLabel} · ${sectionName} · ${currentLabel}`}
        aria-controls={listId}
        aria-expanded={expanded}
        onClick={() => setExpanded(open => !open)}
      >
        <span className="lesson-rail__context">{sectionName}</span>
        <span className="lesson-rail__current">{currentLabel}</span>
        <span className="lesson-rail__chevron" aria-hidden="true" />
      </button>
      <ul className="lesson-rail__list" id={listId} data-open={expanded}>
        {section.items.map(item => {
          const objective = getObjectiveByPath(item.path)
          return (
            <li key={item.path}>
              <Link
                to={item.path}
                className={objective ? 'lesson-rail__link' : 'lesson-rail__link lesson-rail__link--extra'}
                aria-current={current === item ? 'page' : undefined}
                onClick={event => {
                  if (expanded && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                    setExpanded(false)
                    if (current === item) toggle.current?.focus()
                  }
                }}
              >
                {objective && <span className="lesson-rail__number">{objective.id}.</span>}
                <span>{item.label[lang]}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
