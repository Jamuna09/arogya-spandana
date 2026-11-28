import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X, ArrowRight, Search, Hospital } from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import {
  SeverityBadge,
  StatusBadge,
  GpsLocationCard,
  AuthorisedPatientCard,
} from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function IncomingRequests() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const {
    requests,
    acceptRequest,
    declineRequest,
    setActiveCaseId,
  } = useEmergencyStore()

  const [statusFilter, setStatusFilter] = useState('Pending')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [decliningId, setDecliningId] = useState(null)
  const [declineReason, setDeclineReason] = useState(() => t('incomingRequests.defaultDeclineReason'))

  const filtered = useMemo(() => {
    return requests
      .filter((r) => {
        if (statusFilter === 'Pending') return r.status === 'Pending'
        if (statusFilter === 'Active') return ['Accepted', 'En route', 'On scene', 'Transporting'].includes(r.status)
        if (statusFilter === 'Closed') return ['Handed over', 'Declined'].includes(r.status)
        return true
      })
      .filter((r) => (severityFilter === 'All' ? true : r.severity === severityFilter))
      .filter((r) => {
        if (!search.trim()) return true
        const q = search.toLowerCase()
        return (
          r.id.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.symptoms.toLowerCase().includes(q) ||
          r.location.district.toLowerCase().includes(q) ||
          r.location.label.toLowerCase().includes(q)
        )
      })
  }, [requests, statusFilter, severityFilter, search])

  const handleAccept = (id) => {
    acceptRequest(id)
    navigate('/responder/active')
  }

  const handleConfirmDecline = (id) => {
    declineRequest(id, declineReason.trim() || t('incomingRequests.defaultDeclineReason'))
    setDecliningId(null)
  }

  const pendingCount = requests.filter((r) => r.status === 'Pending').length
  const activeCount = requests.filter((r) => ['Accepted', 'En route', 'On scene', 'Transporting'].includes(r.status)).length

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('incomingRequests.title')}</h1>
        <p className="mt-2 max-w-2xl text-ink/70">{t('incomingRequests.subtitle')}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-white p-4">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t('incomingRequests.title')}>
          {[
            { id: 'Pending', label: t('incomingRequests.tabs.Pending', { count: pendingCount }) },
            { id: 'Active', label: t('incomingRequests.tabs.Active', { count: activeCount }) },
            { id: 'Closed', label: t('incomingRequests.tabs.Closed') },
            { id: 'All', label: t('incomingRequests.tabs.All') },
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.id ? 'bg-teal text-white' : 'bg-paper text-ink/75 hover:bg-mist'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-2.5 text-ink/45" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('incomingRequests.searchPlaceholder')}
              className="rounded-lg border border-ink/20 py-1.5 pl-8 pr-3 text-xs text-ink"
            />
          </div>
          <select
            aria-label={t('incomingRequests.severityAria')}
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-lg border border-ink/20 bg-white px-2.5 py-1.5 text-xs font-medium text-ink"
          >
            <option value="All">{t('incomingRequests.allSeverities')}</option>
            <option value="High">{t('triage.levels.High')}</option>
            <option value="Moderate">{t('triage.levels.Moderate')}</option>
            <option value="Low">{t('triage.levels.Low')}</option>
          </select>
        </div>
      </div>

      {/* Request cards */}
      <div className="space-y-5">
        {filtered.map((req) => (
          <article key={req.id} className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-ink/60">{req.id}</span>
                  <span className="text-xs text-ink/50">{t('incomingRequests.receivedAt', { time: req.createdAt })}</span>
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                  {(req.categoryId && t(`triageEngine.categories.${req.categoryId}`)) || req.category}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge level={req.severity} />
                <StatusBadge status={req.status} />
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-paper p-3.5 text-sm">
                <p className="font-medium text-ink">{req.symptoms}</p>
                {req.reasons?.length > 0 && (
                  <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink/75">
                    {req.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-3">
                  <GpsLocationCard location={req.location} />
                  <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-xs">
                    <Hospital size={15} className="shrink-0 text-teal" />
                    <span>
                      {t('incomingRequests.requestedDest')} <strong className="text-ink">{req.hospitalName}</strong>
                    </span>
                  </div>
                </div>

                <AuthorisedPatientCard authorisedInfo={req.authorisedInfo} />
              </div>

              {/* Action row */}
              {req.status === 'Pending' ? (
                <div className="border-t border-ink/10 pt-4">
                  {decliningId === req.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={declineReason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        placeholder={t('incomingRequests.declinePlaceholder')}
                        className="flex-1 rounded-lg border border-ink/25 px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmDecline(req.id)}
                        className="rounded-lg bg-pulse px-4 py-2 text-sm font-semibold text-white hover:bg-pulse-dark"
                      >
                        {t('incomingRequests.confirmDecline')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDecliningId(null)}
                        className="rounded-lg border border-ink/20 px-3 py-2 text-sm font-medium text-ink/75"
                      >
                        {t('incomingRequests.cancel')}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleAccept(req.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
                      >
                        <Check size={16} /> {t('incomingRequests.acceptBtn')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDecliningId(req.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-pulse/35 bg-white px-4 py-2.5 text-sm font-semibold text-pulse-dark hover:bg-pulse-soft"
                      >
                        <X size={16} /> {t('incomingRequests.declineBtn')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3 text-xs text-ink/70">
                  <span>
                    {req.assignedResponderName
                      ? t('incomingRequests.assignedTo', { name: req.assignedResponderName })
                      : req.declineReason
                      ? t('incomingRequests.declinedReason', { reason: req.declineReason })
                      : t('incomingRequests.updatedAt', { time: req.updatedAt })}
                  </span>
                  {req.status !== 'Declined' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCaseId(req.id)
                        navigate('/responder/active')
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-teal hover:underline"
                    >
                      {t('incomingRequests.openActiveCase')} <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink/25 bg-white p-8 text-center text-sm text-ink/70">
            {t('incomingRequests.emptyFilter')}
          </div>
        )}
      </div>
    </div>
  )
}
