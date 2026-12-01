import type { ObjectiveLevel } from '../data/objectives'
import { useLanguage } from '../i18n/LanguageContext'
import { t } from '../i18n/ui'

type ObjectiveBadgeProps = {
  level: ObjectiveLevel
}

export default function ObjectiveBadge({ level }: ObjectiveBadgeProps) {
  const { lang } = useLanguage()
  const className =
    level === 'H3' ? 'objective-badge objective-badge--h3' : 'objective-badge objective-badge--h4'
  return (
    <span className={className} title={`${t(lang, 'objectiveLevel')} ${level}`}>
      {level}
    </span>
  )
}
