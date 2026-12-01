import { Link, Outlet, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { t } from '../i18n/ui'
import LanguageToggle from './LanguageToggle'
import ThemeToggle from './ThemeToggle'

export default function Layout() {
  const { lang } = useLanguage()
  const { pathname } = useLocation()

  const navItems = [
    { to: '/', label: t(lang, 'navHome'), active: pathname === '/' },
    { to: '/maalpinde', label: t(lang, 'navObjectives'), active: pathname === '/maalpinde' },
    { to: '/test/oversigt', label: t(lang, 'navTest'), active: pathname.startsWith('/test/') },
    { to: '/sikkerhed/kryptering', label: t(lang, 'navSecurity'), active: pathname.startsWith('/sikkerhed/') },
  ]

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="site-logo">
            <strong>Mercantec</strong>
            <small>{lang === 'da' ? 'Test & sikkerhed' : 'Test & security'}</small>
          </Link>
          <div className="site-header__right">
            <nav aria-label={t(lang, 'navAria')}>
              <ul className="site-nav">
                {navItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={item.active ? (pathname === item.to ? 'page' : 'location') : undefined}
                      className={item.active ? 'active' : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="site-header__preferences">
              <ThemeToggle />
              <LanguageToggle />
            </div>
          </div>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>
          {t(lang, 'footer')} ·{' '}
          <a href="https://testing.mercantec.tech">testing.mercantec.tech</a>
        </p>
      </footer>
    </>
  )
}
