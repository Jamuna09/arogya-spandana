import { Link } from 'react-router-dom'
import { Menu, X, Phone } from 'lucide-react'
import Logo from './Logo.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import { useUiStore } from '../store/useUiStore.js'
import { useTranslation } from '../lib/useTranslation.js'

export default function Navbar() {
  const { menuOpen, toggleMenu, closeMenu } = useUiStore()
  const { t } = useTranslation()

  const links = [
    { href: '#how', label: t('nav.howItWorks') },
    { href: '#roles', label: t('nav.whoItIsFor') },
    { href: '#safety', label: t('nav.safety') },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex" aria-label={t('nav.mainAria')}>
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-ink/80 hover:text-teal">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          <a href="tel:112" className="flex items-center gap-2 rounded-lg bg-pulse px-4 py-2 text-sm font-semibold text-white hover:bg-pulse-dark">
            <Phone size={16} /> {t('nav.call112')}
          </a>
          <Link to="/patient" className="rounded-lg border border-ink/20 px-4 py-2 text-sm font-semibold hover:border-teal hover:text-teal">
            {t('nav.openApp')}
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher compact />
          <button
            className="rounded-lg p-2"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-ink/10 bg-paper px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col" aria-label={t('nav.mobileAria')}>
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={closeMenu} className="py-3 text-base font-medium">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a href="tel:112" className="flex items-center justify-center gap-2 rounded-lg bg-pulse py-3 font-semibold text-white">
              <Phone size={16} /> {t('nav.call112')}
            </a>
            <Link to="/patient" onClick={closeMenu} className="rounded-lg border border-ink/20 py-3 text-center font-semibold">
              {t('nav.openApp')}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
