import { Building2, BookOpen, Users } from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { useTranslation } from '../../lib/useTranslation.js'

export default function AdminDashboard({ page }) {
  const { t } = useTranslation()
  const {
    hospitals,
    firstAidGuides,
    responders,
    toggleHospitalAccepting,
    toggleFirstAidEnabled,
    toggleAdminResponderStatus,
  } = useEmergencyStore()

  const section = page || 'Admin home'
  const heading =
    section === 'Hospitals'
      ? t('layout.navLabels.admin:hospitals')
      : section === 'First-aid content'
      ? t('layout.navLabels.admin:content')
      : section === 'Responders'
      ? t('layout.navLabels.admin:responders')
      : t('adminDashboard.homeTitle')

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{heading}</h1>
        <p className="mt-2 max-w-2xl text-ink/70">{t('adminDashboard.subtitle')}</p>
      </div>

      {(section === 'Admin home' || section === 'Hospitals') && (
        <section className="rounded-2xl border border-ink/15 bg-white p-5">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <Building2 size={18} className="text-teal" /> {t('adminDashboard.hospitalsHeading', { count: hospitals.length })}
          </div>
          <div className="mt-4 divide-y divide-ink/10">
            {hospitals.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-ink">{h.name}</p>
                  <p className="text-xs text-ink/65">
                    {t(`common.districts.${h.district}`) || h.district} · {t(`common.hospitalTypes.${h.type}`) || h.type} · {t('adminDashboard.bedsSuffix', { count: h.bedsAvailable })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleHospitalAccepting(h.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    h.acceptingEmergency
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border border-pulse/25 bg-pulse-soft text-pulse-dark'
                  }`}
                >
                  {h.acceptingEmergency ? t('adminDashboard.acceptingEmergency') : t('adminDashboard.markedFull')}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {(section === 'Admin home' || section === 'First-aid content') && (
        <section className="rounded-2xl border border-ink/15 bg-white p-5">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <BookOpen size={18} className="text-teal" /> {t('adminDashboard.firstAidHeading', { count: firstAidGuides.length })}
          </div>
          <div className="mt-4 divide-y divide-ink/10">
            {firstAidGuides.map((g) => {
              const gTitle = t(`firstAid.guides.${g.id}.title`)
              const displayTitle = typeof gTitle === 'string' && !gTitle.startsWith('firstAid.') ? gTitle : g.title
              const urgencyLabel = t(`triage.levels.${g.urgency}`) || g.urgency
              return (
                <div key={g.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{displayTitle}</p>
                    <p className="text-xs text-ink/65">
                      {t('adminDashboard.stepsUrgency', { steps: g.steps.length, urgency: urgencyLabel })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFirstAidEnabled(g.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      g.enabled
                        ? 'border border-teal/25 bg-mist text-teal-dark'
                        : 'border border-ink/15 bg-paper text-ink/60'
                    }`}
                  >
                    {g.enabled ? t('adminDashboard.published') : t('adminDashboard.hidden')}
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {(section === 'Admin home' || section === 'Responders') && (
        <section className="rounded-2xl border border-ink/15 bg-white p-5">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <Users size={18} className="text-teal" /> {t('adminDashboard.respondersHeading', { count: responders.length })}
          </div>
          <div className="mt-4 divide-y divide-ink/10">
            {responders.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-ink">{r.unitName}</p>
                  <p className="text-xs text-ink/65">
                    {r.lead} · {t(`common.districts.${r.district}`) || r.district}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleAdminResponderStatus(r.id)}
                  className="rounded-lg border border-ink/20 bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-teal hover:text-teal"
                >
                  {t('adminDashboard.statusPrefix', { status: t(`common.availability.${r.status}`) || r.status })}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
