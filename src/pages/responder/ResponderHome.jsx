import { Link } from 'react-router-dom'
import { Siren, Radio, CheckCircle2, ArrowRight, MapPin, ShieldAlert, ScanLine } from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { SeverityBadge, StatusBadge } from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function ResponderHome() {
  const { t } = useTranslation()
  const {
    requests,
    responders,
    activeResponderId,
    setActiveResponderId,
    responderAvailability,
    setResponderAvailability,
    activeCaseId,
  } = useEmergencyStore()

  const pending = requests.filter((r) => r.status === 'Pending')
  const activeCases = requests.filter((r) => ['Accepted', 'En route', 'On scene', 'Transporting'].includes(r.status))
  const completed = requests.filter((r) => r.status === 'Handed over')
  const currentUnit = responders.find((r) => r.id === activeResponderId) || responders[0]
  const currentActiveCase = requests.find((r) => r.id === activeCaseId) || activeCases[0]
  const topPending = pending.find((r) => r.severity === 'High') || pending[0]

  const availLabel = t(`common.availability.${responderAvailability}`) || responderAvailability

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('responderHome.title')}</h1>
          <p className="mt-2 max-w-2xl text-ink/70">{t('responderHome.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-ink/15 bg-white p-2.5">
          <select
            aria-label={t('responderHome.unitAria')}
            value={activeResponderId}
            onChange={(e) => setActiveResponderId(e.target.value)}
            className="rounded-lg border border-ink/15 bg-paper px-3 py-1.5 text-xs font-semibold text-ink"
          >
            {responders.map((r) => (
              <option key={r.id} value={r.id}>
                {r.unitName} · {r.lead}
              </option>
            ))}
          </select>

          <div className="flex rounded-lg border border-ink/15 bg-paper p-0.5 text-xs font-semibold">
            {['Available', 'On case', 'Off duty'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setResponderAvailability(st)}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  responderAvailability === st
                    ? st === 'Available'
                      ? 'bg-teal text-white'
                      : st === 'On case'
                      ? 'bg-amber-ink text-white'
                      : 'bg-ink text-white'
                    : 'text-ink/70 hover:text-ink'
                }`}
              >
                {t(`common.availability.${st}`) || st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/responder/requests" className="rounded-2xl border border-pulse/25 bg-pulse-soft/45 p-5 hover:border-pulse">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-pulse-dark">{t('responderHome.incomingQueue')}</span>
            <Siren size={18} className="text-pulse" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-ink">{pending.length}</p>
          <p className="mt-1 text-xs text-ink/70">
            {t('responderHome.highPriorityWaiting', { count: pending.filter((r) => r.severity === 'High').length })}
          </p>
        </Link>

        <Link to="/responder/active" className="rounded-2xl border border-teal/30 bg-mist/60 p-5 hover:border-teal">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-teal-dark">{t('responderHome.activeCoord')}</span>
            <Radio size={18} className="text-teal" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-ink">{activeCases.length}</p>
          <p className="mt-1 text-xs text-ink/70">
            {t('responderHome.unitSummary', { unit: currentUnit?.unitName || '', status: availLabel })}
          </p>
        </Link>

        <div className="rounded-2xl border border-ink/15 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink/60">{t('responderHome.handedOver')}</span>
            <CheckCircle2 size={18} className="text-teal" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-ink">{completed.length}</p>
          <p className="mt-1 text-xs text-ink/70">{t('responderHome.completedToday')}</p>
        </div>
      </div>

      {/* Scan Patient Medical QR banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal/30 bg-white p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mist text-teal">
            <ScanLine size={22} />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">{t('responderHome.scanTitle')}</h2>
            <p className="mt-0.5 text-sm text-ink/70">{t('responderHome.scanDesc')}</p>
          </div>
        </div>
        <Link
          to="/responder/scan-qr"
          className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
        >
          <ScanLine size={16} /> {t('responderHome.openScannerBtn')}
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Next incoming request */}
        <section className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <h2 className="font-display text-lg font-bold">{t('responderHome.highestPriorityTitle')}</h2>
            <Link to="/responder/requests" className="text-xs font-semibold text-teal hover:underline">
              {t('responderHome.viewAllLink', { count: pending.length })}
            </Link>
          </div>

          {topPending ? (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-ink/60">{topPending.id} · {topPending.createdAt}</span>
                <SeverityBadge level={topPending.severity} />
              </div>
              <h3 className="font-display text-xl font-bold">
                {(topPending.categoryId && t(`triageEngine.categories.${topPending.categoryId}`)) || topPending.category}
              </h3>
              <p className="text-sm text-ink/80">{topPending.symptoms}</p>
              <p className="flex items-center gap-1.5 text-xs text-ink/70">
                <MapPin size={14} className="text-teal" />
                {topPending.location.label} ({t(`common.districts.${topPending.location.district}`) || topPending.location.district})
              </p>
              <Link
                to="/responder/requests"
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
              >
                {t('responderHome.reviewGpsBtn')} <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <p className="mt-4 text-sm text-ink/65">{t('responderHome.noPending')}</p>
          )}
        </section>

        {/* Current active case */}
        <section className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <h2 className="font-display text-lg font-bold">{t('responderHome.currentActiveTitle')}</h2>
            <Link to="/responder/active" className="text-xs font-semibold text-teal hover:underline">
              {t('responderHome.openWorkspace')}
            </Link>
          </div>

          {currentActiveCase ? (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-ink/60">{currentActiveCase.id}</span>
                <StatusBadge status={currentActiveCase.status} />
              </div>
              <h3 className="font-display text-xl font-bold">
                {(currentActiveCase.categoryId && t(`triageEngine.categories.${currentActiveCase.categoryId}`)) || currentActiveCase.category}
              </h3>
              <p className="text-sm text-ink/80">
                {t('responderHome.destinationLabel')} <strong>{currentActiveCase.hospitalName}</strong>
              </p>
              <p className="flex items-center gap-1.5 text-xs text-ink/70">
                <MapPin size={14} className="text-teal" />
                {currentActiveCase.location.label}
              </p>
              <Link
                to="/responder/active"
                className="mt-2 inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-paper px-4 py-2.5 text-sm font-semibold text-ink hover:border-teal hover:text-teal"
              >
                {t('responderHome.updateStatusBtn')} <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <p className="mt-4 text-sm text-ink/65">{t('responderHome.noActiveCase')}</p>
          )}
        </section>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-ink/15 bg-mist/60 p-4 text-xs text-ink/75">
        <ShieldAlert size={16} className="mt-0.5 shrink-0 text-teal" />
        <span>{t('responderHome.simNote')}</span>
      </div>
    </div>
  )
}
