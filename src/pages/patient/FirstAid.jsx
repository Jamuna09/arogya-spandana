import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { AlertOctagon, PhoneCall, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { SeverityBadge } from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function FirstAid() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { firstAidGuides } = useEmergencyStore()
  const activeGuides = firstAidGuides.filter((g) => g.enabled)
  const topicParam = searchParams.get('topic')

  const [selectedId, setSelectedId] = useState(
    () => activeGuides.find((g) => g.id === topicParam)?.id || activeGuides[0]?.id || ''
  )

  useEffect(() => {
    if (topicParam && activeGuides.some((g) => g.id === topicParam)) {
      setSelectedId(topicParam)
    }
  }, [topicParam, activeGuides])

  const guide = activeGuides.find((g) => g.id === selectedId) || activeGuides[0]
  const localized = guide ? t(`firstAid.guides.${guide.id}`) : null
  const title = localized?.title || guide?.title
  const summary = localized?.summary || guide?.summary
  const steps = Array.isArray(localized?.steps) ? localized.steps : guide?.steps || []
  const doNot = Array.isArray(localized?.doNot) ? localized.doNot : guide?.doNot || []
  const whenToCall112 = localized?.whenToCall112 || guide?.whenToCall112

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('firstAid.title')}</h1>
          <p className="mt-2 max-w-2xl text-ink/70">
            {t('firstAid.subtitle')}
          </p>
        </div>
        <Link
          to="/patient/report"
          className="rounded-xl bg-pulse px-4 py-2.5 text-sm font-semibold text-white hover:bg-pulse-dark"
        >
          {t('firstAid.reportBtn')}
        </Link>
      </div>

      {/* Topic pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('firstAid.ariaTopics')}>
        {activeGuides.map((g) => {
          const active = g.id === guide?.id
          const gTitle = t(`firstAid.guides.${g.id}.title`)
          return (
            <button
              key={g.id}
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedId(g.id)
                setSearchParams({ topic: g.id })
              }}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'border-teal bg-teal text-white'
                  : 'border-ink/15 bg-white text-ink hover:border-teal hover:text-teal'
              }`}
            >
              {typeof gTitle === 'string' && !gTitle.startsWith('firstAid.') ? gTitle : g.title}
            </button>
          )
        })}
      </div>

      {guide && (
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{title}</h2>
                <p className="mt-1 text-sm text-ink/75">{summary}</p>
              </div>
              <SeverityBadge level={guide.urgency} />
            </div>

            <h3 className="mt-5 font-display text-base font-bold text-ink">{t('firstAid.stepsHeading')}</h3>
            <ol className="mt-3 space-y-3">
              {steps.map((step, idx) => (
                <li key={idx} className="flex gap-3 rounded-xl border border-ink/10 bg-paper p-3.5 text-sm leading-relaxed text-ink">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-ink/15 bg-mist/70 p-3.5 text-xs leading-relaxed text-ink/80">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-teal" />
              <span>{t('firstAid.disclaimer')}</span>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-pulse/30 bg-pulse-soft p-5">
              <div className="flex items-center gap-2 font-display text-base font-bold text-pulse-dark">
                <AlertOctagon size={18} /> {t('firstAid.doNotHeading')}
              </div>
              <ul className="mt-3 space-y-2 text-sm text-pulse-dark">
                {doNot.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">• {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-ink/15 bg-ink p-5 text-white">
              <div className="flex items-center gap-2 font-display text-base font-bold">
                <ShieldAlert size={18} className="text-pulse" /> {t('firstAid.when112Heading')}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{whenToCall112}</p>
              <a
                href="tel:112"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-pulse py-3 text-sm font-semibold text-white hover:bg-pulse-dark"
              >
                <PhoneCall size={16} /> {t('firstAid.call112Now')}
              </a>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
