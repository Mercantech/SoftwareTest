import { useRef, useState } from 'react'
import CodeBlock from '../../components/CodeBlock'
import { useLanguage } from '../../i18n/LanguageContext'
import { sourceFiles } from './unitOrderExamples'

export function Commands({ children }: { children: string }) {
  const { lang } = useLanguage()
  const container = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(children)
      setMessage(lang === 'da' ? 'Kopieret' : 'Copied')
    } catch {
      const code = container.current?.querySelector('pre code')
      const selection = window.getSelection()
      if (code && selection) {
        const range = document.createRange()
        range.selectNodeContents(code)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      setMessage(lang === 'da'
        ? 'Kopiér den markerede tekst med Ctrl+C eller ⌘C.'
        : 'Press Ctrl+C or ⌘C to copy the selected text.')
    }
  }

  return (
    <div ref={container}>
      <CodeBlock language="bash">{children}</CodeBlock>
      <button type="button" className="btn btn--ghost" onClick={copy}>
        {lang === 'da' ? 'Kopiér kommandoer' : 'Copy commands'}
      </button>{' '}
      <span role="status">{message}</span>
    </div>
  )
}

export function OrderSourceFiles() {
  const { lang } = useLanguage()
  return sourceFiles.map(({ path, source }) => {
    const fileName = path.split('/').pop()
    return (
      <details key={path}>
        <summary><code>{path}</code></summary>
        <CodeBlock language="csharp">{source.trimEnd()}</CodeBlock>
        <a download={fileName} href={`data:text/plain;charset=utf-8,${encodeURIComponent(source)}`}>
          {lang === 'da' ? 'Hent' : 'Download'} {fileName}
        </a>
      </details>
    )
  })
}
