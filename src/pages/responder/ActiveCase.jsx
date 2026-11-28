import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, Hospital, Phone, Save, ArrowRight } from 'lucide-react'
import { useEmergencyStore, REQUEST_STATUS_FLOW } from '../../store/useEmergencyStore.js'
import {
  SeverityBadge,
  StatusBadge,
  GpsLocationCard,
  AuthorisedPatientCard,
} from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function ActiveCase() {
  const { t } = useTranslation()
  const {
    requests,
    activeCaseId,
    setActiveCaseId,
    updateRequestStatus,
    updateResponderNotes,
    hospitals,
  } = useEmergencyStore()

  const coordCases = requests.filter((r) => r.status !== 'Pending' && r.status !== 'Declined')
  const current = coordCases.find((r) => r.id === activeCaseId) || coordCases[0]

  const [statusNote, setStatusNote] = useState('')
  const [notesDraft, setNotesDraft] = useState(() => current?.responderNotes || '')
  const [notesSaved, setNotesSaved] = useState(false)

  useEffect(() => {
    setNotesDraft(current?.responderNotes || '')
  }, [current?.id, current?.responderNotes])

  if (!current) {
    return (
      <div className="max-w-2xl space-y-4">
        <h1 className="text-3xl font-bold">{t('activeCase.title')}</h1>
        <div className="rounded-2xl border border-dashed border-ink/25 bg-white p-8">
          <p className="font-semibold text-ink">{t('activeCase.emptyTitle')}</p>
          <p className="mt-1 text-sm text-ink/70">{t('activeCase.emptyDesc')}</p>
          <Link
            to="/responder/requests"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
          >
            {t('activeCase.goToRequests')} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    )
  }

  const currentIdx = REQUEST_STATUS_FLOW.indexOf(current.status)
  const hospital = hospitals.find((h) => h.id === current.hospitalId)

  const handleStatusChange = (nextStatus) => {
    updateRequestStatus(current.id, nextStatus, statusNote.trim())
    setStatusNote('')
  }

  const handleSaveNotes = (e) => {
    e.preventDefault()
    updateResponderNotes(current.id, notesDraft)
    setNotesSaved(true)
    setTimeout(() => setNotesSaved(false), 2000)
  }

  const nextStatus = currentIdx < REQUEST_STATUS_FLOW.length - 1 ? REQUEST_STATUS_FLOW[currentIdx + 1] : null

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-ink/60">{current.id}</span>
            <SeverityBadge level={current.severity} />
            <StatusBadge status={current.status} />
          </div>
          <h1 className="mt-1 text-3xl font-bold">
            {(current.categoryId && t(`triageEngine.categories.${current.categoryId}`)) || current.category}
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            {t('activeCase.assignedUnit')} <strong>{current.assignedResponderName || 'Responder Unit'}</strong>
          </p>
        </div>

        {coordCases.length > 1 && (
          <label className="text-xs font-semibold text-ink/70">
            {t('activeCase.switchCase')}
            <select
              value={current.id}
              onChange={(e) => {
                const nextId = e.target.value
                setActiveCaseId(nextId)
                const found = coordCases.find((c) => c.id === nextId)
                setNotesDraft(found?.responderNotes || '')
              }}
              className="mt-1 block rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm font-medium text-ink"
            >
              {coordCases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} · {(c.categoryId && t(`triageEngine.categories.${c.categoryId}`)) || c.category} ({t(`common.statuses.${c.status}`) || c.status})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Status updater */}
      <section className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">{t('activeCase.updateStatusTitle')}</h2>
        <p className="mt-1 text-xs text-ink/70">{t('activeCase.updateStatusDesc')}</p>

        <div className="mt-4 grid gap-2 sm:grid-cols-5">
          {REQUEST_STATUS_FLOW.map((step, idx) => {
            const done = currentIdx >= idx
            const isCurrent = current.status === step
            return (
              <button
                key={step}
                type="button"
                onClick={() => handleStatusChange(step)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors ${
                  isCurrent
                    ? 'border-teal bg-teal text-white'
                    : done
                    ? 'border-teal/35 bg-mist text-teal-dark hover:bg-teal/15'
                    : 'border-ink/20 bg-paper text-ink hover:border-teal hover:text-teal'
                }`}
              >
                {done ? <CheckCircle2 size={15} /> : <Clock size={15} />}
                {t(`common.statuses.${step}`) || step}
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <input
            type="text"
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder={t('activeCase.notePlaceholder')}
            className="flex-1 rounded-xl border border-ink/20 px-3 py-2 text-sm"
          />
          {nextStatus && (
            <button
              type="button"
              onClick={() => handleStatusChange(nextStatus)}
              className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark"
            >
              {t('activeCase.advanceBtn', { status: t(`common.statuses.${nextStatus}`) || nextStatus })}
            </button>
          )}
        </div>
      </section>

      {/* GPS, Hospital & Authorised Patient Info */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <GpsLocationCard location={current.location} />

          <div className="rounded-2xl border border-ink/15 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Hospital size={16} className="text-teal" />
              {t('activeCase.destinationTitle')}
            </div>
            <p className="mt-2 text-sm font-semibold text-ink">{current.hospitalName}</p>
            {hospital && (
              <div className="mt-1 space-y-1 text-xs text-ink/75">
                <p>{hospital.address} · {t('activeCase.bedsLabel', { count: hospital.bedsAvailable })}</p>
                <a href={`tel:${hospital.phone}`} className="inline-flex items-center gap-1 font-semibold text-teal hover:underline">
                  <Phone size={12} /> {t('activeCase.callHospital', { phone: hospital.phone })}
                </a>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-ink/15 bg-white p-4">
            <h3 className="font-display text-sm font-bold text-ink">{t('activeCase.symptomsTitle')}</h3>
            <p className="mt-2 text-sm text-ink/85">{current.symptoms}</p>
            {current.reasons?.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink/70">
                {current.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <AuthorisedPatientCard authorisedInfo={current.authorisedInfo} />

          <form onSubmit={handleSaveNotes} className="rounded-2xl border border-ink/15 bg-white p-4">
            <label className="block text-sm font-bold text-ink">
              {t('activeCase.fieldNotesLabel')}
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder={t('activeCase.fieldNotesPlaceholder')}
                className="mt-2 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="mt-3 flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-dark"
              >
                <Save size={14} /> {t('activeCase.saveNoteBtn')}
              </button>
              {notesSaved && <span className="text-xs font-medium text-teal-dark">{t('activeCase.saved')}</span>}
            </div>
          </form>
        </div>
      </div>

      {/* Case timeline */}
      <section className="rounded-2xl border border-ink/15 bg-white p-5">
        <h2 className="font-display text-base font-bold">{t('activeCase.timelineTitle')}</h2>
        <ol className="mt-3 space-y-2.5">
          {current.timeline.map((entry, idx) => (
            <li key={`${entry.status}-${idx}`} className="flex flex-wrap items-baseline gap-2 border-l-2 border-teal pl-3 text-sm">
              <span className="font-mono text-xs font-semibold text-ink/60">{entry.time}</span>
              <StatusBadge status={entry.status} />
              <span className="text-ink/85">{entry.note}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
