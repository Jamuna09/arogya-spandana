import { NavLink, Outlet, Link } from 'react-router-dom'
import { ArrowLeft, Phone } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import ApiStatusBadge from '../components/ApiStatusBadge.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import { ROLES } from '../lib/roles.js'
import { useEmergencyStore } from '../store/useEmergencyStore.js'
import { useTranslation } from '../lib/useTranslation.js'

export default function DashboardLayout({ role }) {
  const { t } = useTranslation()
  const cfg = ROLES[role]
  const roleLabel = t(`roles.items.${role}.label`) || cfg.label
  const pendingCount = useEmergencyStore(
    (s) => s.requests.filter((r) => r.status === 'Pending').length
  )

  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-ink/10 bg-white md:border-b-0 md:border-r">
        <div className="flex h-16 items-center px-4"><Logo /></div>
        <p className="px-4 pb-2 text-sm font-semibold text-teal">
          {t('layout.interfaceSuffix', { role: roleLabel })}
        </p>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible" aria-label={t('layout.navigationAria', { role: roleLabel })}>
          {cfg.nav.map((n) => (
            <NavLink
              key={n.path}
              to={`/${role}/${n.path}`}
              end={n.path === ''}
              className={({ isActive }) =>
                `flex items-center justify-between whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-mist text-teal-dark' : 'text-ink/75 hover:bg-mist/60'}`
              }
            >
              <span>{t(`layout.navLabels.${role}:${n.path}`) || n.label}</span>
              {role === 'responder' && n.path === 'requests' && pendingCount > 0 && (
                <span className="ml-2 rounded-full bg-pulse px-2 py-0.5 text-[11px] font-bold text-white">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-ink/10 p-3 md:block">
          <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink/50">
            {t('layout.switchView')}
          </p>
          <div className="grid grid-cols-2 gap-1">
            {Object.entries(ROLES).map(([key, r]) => (
              <Link
                key={key}
                to={`/${key}`}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  key === role
                    ? 'bg-ink text-white'
                    : 'text-ink/70 hover:bg-mist hover:text-teal-dark'
                }`}
              >
                {t(`roles.items.${key}.label`) || r.label}
              </Link>
            ))}
          </div>
        </div>
      </aside>

      <div>
        <header className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-ink/10 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/" className="flex items-center gap-2 text-sm font-medium text-ink/70 hover:text-teal">
              <ArrowLeft size={16} /> <span className="hidden sm:inline">{t('layout.backToHome')}</span>
            </Link>
            <div className="flex items-center gap-1 md:hidden">
              {Object.entries(ROLES).map(([key, r]) => (
                <Link
                  key={key}
                  to={`/${key}`}
                  className={`rounded-md px-2 py-1 text-xs font-medium ${
                    key === role ? 'bg-ink text-white' : 'text-ink/70 hover:bg-mist'
                  }`}
                >
                  {t(`roles.items.${key}.label`) || r.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher compact />
            <div className="hidden lg:block"><ApiStatusBadge /></div>
            <a href="tel:112" className="flex items-center gap-2 rounded-lg bg-pulse px-3 py-2 text-xs font-semibold text-white hover:bg-pulse-dark sm:px-4 sm:text-sm">
              <Phone size={15} /> {t('nav.call112')}
            </a>
          </div>
        </header>
        <main className="p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
