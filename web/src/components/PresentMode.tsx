import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { useLanguage, type Lang } from '../i18n/LanguageContext'
import { t } from '../i18n/ui'
import ImageLightbox, { type LightboxImage } from './ImageLightbox'

export type LessonSlide = {
  title: string
  content: ReactNode
  section?: string
  time?: string
  retain?: boolean
}

export type LinkedPresentation = {
  slides: readonly LessonSlide[]
  lang: Lang
  onClose: () => void
  id?: string
}

type PresentModeProps = {
  contentRef: RefObject<HTMLElement | null>
  slides?: readonly LessonSlide[]
  linkedPresentation?: LinkedPresentation
}

type ArticleSlide = {
  html: string
  title: string
}

function buildSlides(root: HTMLElement): ArticleSlide[] {
  const kids = Array.from(root.children).filter(
    (el) => !(el instanceof HTMLElement && el.classList.contains('lesson-toolbar')),
  )
  if (kids.length === 0) return []

  const groups: Element[][] = []
  let current: Element[] = []

  for (const child of kids) {
    if (child.tagName === 'H2') {
      if (current.length) groups.push(current)
      current = [child]
    } else {
      current.push(child)
    }
  }
  if (current.length) groups.push(current)

  return groups.map((nodes, index) => {
    const titleEl =
      nodes.find((n) => n.tagName === 'H1' || n.tagName === 'H2') ?? nodes[0]
    const title =
      titleEl?.textContent?.trim() ||
      (index === 0 ? 'Intro' : `Slide ${index + 1}`)
    const html = nodes.map((n) => (n as HTMLElement).outerHTML).join('')
    return { html, title }
  })
}

function imageFromClickTarget(target: EventTarget | null): LightboxImage | null {
  if (!(target instanceof Element)) return null
  const openBtn = target.closest('.figure__open')
  const imgEl =
    (openBtn?.querySelector('img') as HTMLImageElement | null) ??
    (target.closest('.figure img') as HTMLImageElement | null)
  if (!imgEl) return null

  const fig = imgEl.closest('figure')
  const captionEl = fig?.querySelector('figcaption')
  // Prefer the first text span (caption), strip source link noise if needed
  const captionSpan = captionEl?.querySelector('span:not(.figure__source)')
  const caption =
    captionSpan?.textContent?.trim() ||
    captionEl?.childNodes[0]?.textContent?.trim() ||
    undefined

  return {
    src: imgEl.currentSrc || imgEl.src,
    alt: imgEl.alt || '',
    caption: caption || undefined,
  }
}

export default function PresentMode({ contentRef, slides, linkedPresentation }: PresentModeProps) {
  const { lang } = useLanguage()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [manualDeck, setManualDeck] = useState<readonly (LessonSlide | ArticleSlide)[]>([])
  const deck = linkedPresentation?.slides ?? manualDeck
  const closeManual = useCallback(() => setManualDeck([]), [])
  const isLinked = Boolean(linkedPresentation)

  // Forward can enter a shared presentation while a manually opened deck is still active.
  if (isLinked && manualDeck.length > 0) setManualDeck([])

  function openPresent() {
    const root = contentRef.current
    if (root) setManualDeck(slides?.length ? slides : buildSlides(root))
  }

  return (
    <>
      <button ref={triggerRef} type="button" className="btn btn--ghost present-mode__trigger" aria-haspopup="dialog" onClick={openPresent}>
        {t(lang, 'presentOpen')}
      </button>
      {deck.length > 0 && (
        <SlideDialog
          key={linkedPresentation ? `${linkedPresentation.lang}/${linkedPresentation.id ?? ''}` : 'manual'}
          deck={deck}
          lang={linkedPresentation?.lang ?? lang}
          onClose={linkedPresentation?.onClose ?? closeManual}
          triggerRef={triggerRef}
        />
      )}
    </>
  )
}

type SlideDialogProps = {
  deck: readonly (LessonSlide | ArticleSlide)[]
  lang: Lang
  onClose: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
}

function SlideDialog({ deck, lang, onClose, triggerRef }: SlideDialogProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const leavingFullscreenByButton = useRef(false)
  const closing = useRef(false)

  const close = useCallback(() => {
    // Escape and fullscreenchange can both arrive before browser Back has completed.
    if (closing.current) return
    closing.current = true
    if (document.fullscreenElement && document.fullscreenElement === dialogRef.current) {
      void document.exitFullscreen().catch(() => undefined)
    }
    onClose()
  }, [onClose])

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(deck.length - 1, Math.max(0, i + delta)))
    },
    [deck.length],
  )

  const toggleFullscreen = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || !document.fullscreenEnabled) return
    if (document.fullscreenElement === dialog) {
      leavingFullscreenByButton.current = true
      void document.exitFullscreen().catch(() => { leavingFullscreenByButton.current = false })
    } else {
      void dialog.requestFullscreen().catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    const active = document.activeElement
    const trigger = active instanceof HTMLElement && active !== document.body && !dialog?.contains(active)
      ? active
      : triggerRef.current
    const app = document.getElementById('root')
    const wasInert = app?.inert ?? false
    const prevOverflow = document.body.style.overflow
    const { scrollX, scrollY } = window
    document.body.style.overflow = 'hidden'
    if (app) app.inert = true
    dialog?.focus({ preventScroll: true })

    let wasFullscreen = false
    const onFullscreen = () => {
      const active = document.fullscreenElement === dialog
      setFullscreen(active)
      // Some browsers consume Escape when they leave native fullscreen.
      if (wasFullscreen && !document.fullscreenElement && !leavingFullscreenByButton.current) close()
      leavingFullscreenByButton.current = false
      wasFullscreen = active
    }
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen)
      document.body.style.overflow = prevOverflow
      if (app) app.inert = wasInert
      if (trigger?.isConnected) {
        trigger.focus({ preventScroll: true })
        if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
          window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' })
        }
      }
    }
  }, [close, triggerRef])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Image lightbox owns Escape / zoom / F while open
      if (lightbox || document.querySelector('[data-image-lightbox]') || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return

      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"], [role="slider"], [role="tablist"]')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown') {
        if (e.key === ' ' && e.target instanceof Element && e.target.closest('button, a')) return
        e.preventDefault()
        go(1)
        return
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        go(-1)
        return
      }
      if (e.key === 'Home') {
        e.preventDefault()
        setIndex(0)
        return
      }
      if (e.key === 'End') {
        e.preventDefault()
        setIndex(deck.length - 1)
        return
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        toggleFullscreen()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close, go, deck.length, lightbox, toggleFullscreen])

  // Cloned slide HTML has no React handlers — open lightbox via delegation
  useEffect(() => {
    if ('content' in deck[index]) return
    const stage = dialogRef.current?.querySelector('.present-mode__stage')
    if (!stage) return

    const onClick = (e: Event) => {
      const image = imageFromClickTarget(e.target)
      if (!image) return
      e.preventDefault()
      e.stopPropagation()
      setLightbox(image)
    }

    stage.addEventListener('click', onClick)
    return () => stage.removeEventListener('click', onClick)
  }, [index, deck])

  const slide = deck[index]
  const curated = 'content' in slide
  const atStart = index <= 0
  const atEnd = index >= deck.length - 1

  return (
    <>
      {createPortal(
            <div
              ref={dialogRef}
              lang={lang}
              className={curated ? 'present-mode present-mode--curated' : 'present-mode'}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
            >
              <div className="present-mode__chrome">
                <p id={curated ? undefined : titleId} className="present-mode__title">
                  {curated ? slide.section ?? t(lang, 'presentTitle') : slide.title}
                  {curated && slide.time && <span className="present-mode__time">{slide.time}</span>}
                </p>
                <p className="present-mode__progress" aria-live="polite" aria-atomic="true">
                  {index + 1} / {deck.length}
                  <span className="present-mode__sr-only"> · {slide.title}</span>
                </p>
                <div className="present-mode__actions">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => go(-1)}
                    disabled={atStart}
                  >
                    {t(lang, 'presentPrev')}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => go(1)}
                    disabled={atEnd}
                  >
                    {t(lang, 'presentNext')}
                  </button>
                  {document.fullscreenEnabled && (
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={toggleFullscreen}
                      aria-pressed={fullscreen}
                    >
                      {fullscreen ? t(lang, 'figureFullscreenExit') : t(lang, 'figureFullscreen')}
                    </button>
                  )}
                  <button type="button" className="btn btn--primary" onClick={close}>
                    {t(lang, 'presentExit')}
                  </button>
                </div>
              </div>

              {deck.map((item, position) => {
                const active = position === index
                if (!active && !('retain' in item && item.retain)) return null
                return (
                  <div className="present-mode__stage" key={position} hidden={!active}>
                    {'content' in item ? (
                      <article className="present-mode__slide present-mode__card">
                        <h2 id={active ? titleId : undefined}>{item.title}</h2>
                        <div className="present-mode__content prose">{item.content}</div>
                      </article>
                    ) : (
                      <div
                        className="present-mode__slide prose lesson"
                        dangerouslySetInnerHTML={{ __html: item.html }}
                      />
                    )}
                  </div>
                )
              })}

              <p className="present-mode__hint">{t(lang, 'presentHint')}</p>

              <nav className="present-mode__dots" aria-label={t(lang, 'presentNavigation')}>
                {deck.map((destination, i) => (
                  <button
                    key={i}
                    type="button"
                    className={
                      i === index
                        ? 'present-mode__dot present-mode__dot--active'
                        : 'present-mode__dot'
                    }
                    aria-label={`${i + 1}. ${destination.title}`}
                    aria-current={i === index ? 'step' : undefined}
                    title={`${i + 1}. ${destination.title}`}
                    onClick={() => setIndex(i)}
                    tabIndex={i === index ? 0 : -1}
                  />
                ))}
              </nav>
            </div>,
            document.body,
          )}

      {lightbox ? (
        <ImageLightbox image={lightbox} onClose={() => setLightbox(null)} />
      ) : null}
    </>
  )
}
