import { Link } from 'react-router-dom'
import { AlertCircle, BookOpen, Building2, UserCheck, ArrowRight, Radio, CheckCircle2, Clock, QrCode, ScanLine } from 'lucide-react'
import { useEmergencyStore, REQUEST_STATUS_FLOW } from '../../store/useEmergencyStore.js'
import { useQrStore } from '../../store/useQrStore.js'
import { SeverityBadge, StatusBadge, GpsLocationCard } from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function PatientHome() {
  const { t } = useTranslation()
  const { requests, activePatientRequestId, patientProfile, patientConsent } = useEmergencyStore()
  const { myProfile } = useQrStore()

  const activeRequest =
    requests.find((r) => r.id === activePatientRequestId) ||
    requests[0]

  const completedSteps = activeRequest
    ? REQUEST_STATUS_FLOW.indexOf(activeRequest.status)
    : -1

  const activeDistrict = t(`common.districts.${patientProfile.district}`) || patientProfile.district

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('patientHome.title')}</h1>
          <p className="mt-2 max-w-2xl text-ink/70">
            {t('patientHome.subtitle')}
          </p>
        </div>
        <Link
          to="/patient/report"
          className="inline-flex items-center gap-2 rounded-xl bg-pulse px-5 py-3 text-sm font-semibold text-white hover:bg-pulse-dark"
        >
          <AlertCircle size={18} /> {t('patientHome.reportCta')}
        </Link>
      </div>

      {/* Quick navigation cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/patient/report" className="group rounded-2xl border border-pulse/30 bg-pulse-soft/50 p-5 hover:border-pulse">
          <AlertCircle className="text-pulse" size={22} />
          <h2 className="mt-3 font-display text-lg font-bold text-ink">{t('patientHome.cards.reportTitle')}</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink/70">
            {t('patientHome.cards.reportDesc')}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-pulse-dark">
            {t('patientHome.cards.reportLink')} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link to="/patient/first-aid" className="group rounded-2xl border border-ink/15 bg-white p-5 hover:border-teal">
          <BookOpen className="text-teal" size={22} />
          <h2 className="mt-3 font-display text-lg font-bold text-ink">{t('patientHome.cards.firstAidTitle')}</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink/70">
            {t('patientHome.cards.firstAidDesc')}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-dark">
            {t('patientHome.cards.firstAidLink')} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link to="/patient/hospitals" className="group rounded-2xl border border-ink/15 bg-white p-5 hover:border-teal">
          <Building2 className="text-teal" size={22} />
          <h2 className="mt-3 font-display text-lg font-bold text-ink">{t('patientHome.cards.hospitalsTitle')}</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink/70">
            {t('patientHome.cards.hospitalsDesc')}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-dark">
            {t('patientHome.cards.hospitalsLink')} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link to="/patient/details" className="group rounded-2xl border border-ink/15 bg-white p-5 hover:border-teal">
          <UserCheck className="text-teal" size={22} />
          <h2 className="mt-3 font-display text-lg font-bold text-ink">{t('patientHome.cards.detailsTitle')}</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink/70">
            {t('patientHome.cards.detailsSummary', {
              name: patientProfile.name,
              district: activeDistrict,
              count: Object.values(patientConsent).filter(Boolean).length,
            })}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-dark">
            {t('patientHome.cards.detailsLink')} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>

      {/* Emergency Medical QR ID integration */}
      <section className="rounded-2xl border border-teal/30 bg-mist/55 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal text-white">
              <QrCode size={22} />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-ink">{t('patientHome.qrCardTitle')}</h2>
              <p className="mt-0.5 text-sm text-ink/75">
                {myProfile
                  ? t('patientHome.qrActiveSummary', {
                      name: myProfile.full_name,
                      qrId: myProfile.qr_id,
                      bloodGroup: myProfile.blood_group,
                    })
                  : t('patientHome.qrEmptySummary')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/patient/qr-id"
              className="rounded-xl bg-teal px-4 py-2 text-xs font-semibold text-white hover:bg-teal-dark"
            >
              {myProfile ? t('patientHome.qrManageBtn') : t('patientHome.qrCreateBtn')}
            </Link>
            <Link
              to="/patient/scan-qr"
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/20 bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-teal hover:text-teal"
            >
              <ScanLine size={14} /> {t('patientHome.qrScanBtn')}
            </Link>
          </div>
        </div>
      </section>

      {/* Live responder coordination status tracker */}
      {activeRequest && (
        <section className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-teal">
                  <Radio size={14} /> {t('patientHome.liveTracker')}
                </span>
                <span className="font-mono text-xs text-ink/60">{activeRequest.id}</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold">
                {(activeRequest.categoryId && t(`triageEngine.categories.${activeRequest.categoryId}`)) || activeRequest.category}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge level={activeRequest.severity} />
              <StatusBadge status={activeRequest.status} />
            </div>
          </div>

          <p className="mt-4 text-sm text-ink/80">{activeRequest.symptoms}</p>

          {activeRequest.status !== 'Declined' ? (
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold text-ink/60">{t('patientHome.handoverProgress')}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {REQUEST_STATUS_FLOW.map((step, idx) => {
                  const done = completedSteps >= idx
                  const current = activeRequest.status === step
                  return (
                    <div
                      key={step}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                        current
                          ? 'border-teal bg-mist text-teal-dark font-semibold'
                          : done
                          ? 'border-teal/30 bg-teal/5 text-teal-dark'
                          : 'border-ink/10 bg-paper text-ink/50'
                      }`}
                    >
                      {done ? <CheckCircle2 size={14} className="shrink-0 text-teal" /> : <Clock size={14} className="shrink-0" />}
                      <span>{t(`common.statuses.${step}`) || step}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-pulse/30 bg-pulse-soft p-3 text-sm text-pulse-dark">
              <strong>{t('patientHome.declinedByUnit')}</strong> {activeRequest.declineReason || t('patientHome.declinedFallback')}. {t('patientHome.declinedHelp')}
            </div>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <GpsLocationCard location={activeRequest.location} compact />
            <div className="rounded-xl border border-ink/15 bg-paper p-3.5 text-sm">
              <p className="text-xs font-semibold text-ink/60">{t('patientHome.assignedDestination')}</p>
              <p className="mt-1 font-semibold text-ink">
                {activeRequest.assignedResponderName || t('patientHome.waitingAcceptance')}
              </p>
              <p className="mt-1 text-xs text-ink/75">
                {t('patientHome.destinationLabel')} <span className="font-medium text-ink">{activeRequest.hospitalName}</span>
              </p>
              {activeRequest.responderNotes && (
                <p className="mt-2 rounded-lg border border-ink/10 bg-white px-2.5 py-1.5 text-xs text-ink/80">
                  <strong>{t('patientHome.responderNoteLabel')}</strong> {activeRequest.responderNotes}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-xs text-ink/65">
            <span>{t('patientHome.lastUpdated', { time: activeRequest.updatedAt })}</span>
            <Link to="/responder/requests" className="font-semibold text-teal hover:underline">
              {t('patientHome.switchResponderLink')}
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
