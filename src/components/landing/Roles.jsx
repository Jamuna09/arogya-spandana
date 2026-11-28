import { Link } from 'react-router-dom'
import { ArrowRight, HeartPulse, Siren, Stethoscope, Settings2 } from 'lucide-react'
import { ROLES } from '../../lib/roles.js'
import { useTranslation } from '../../lib/useTranslation.js'

const ICONS = { patient: HeartPulse, responder: Siren, doctor: Stethoscope, admin: Settings2 }

export default function Roles() {
  const { t } = useTranslation()

  return (
    <section id="roles" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
      <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">{t('roles.heading')}</h2>
      <p className="mt-3 max-w-xl text-ink/70">{t('roles.subtitle')}</p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {Object.entries(ROLES).map(([key, r]) => {
          const Icon = ICONS[key]
          const label = t(`roles.items.${key}.label`) || r.label
          const blurb = t(`roles.items.${key}.blurb`) || r.blurb
          return (
            <Link key={key} to={`/${key}`} className="group flex gap-4 rounded-2xl border border-ink/15 bg-white p-6 hover:border-teal">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mist text-teal">
                <Icon size={24} />
              </span>
              <span>
                <span className="flex items-center gap-2 font-display text-xl font-bold">
                  {label}
                  <ArrowRight size={18} className="text-teal transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-ink/70">{blurb}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
