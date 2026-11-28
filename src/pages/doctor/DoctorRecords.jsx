import { Stethoscope, Lock, ShieldCheck } from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { SeverityBadge, StatusBadge, AuthorisedPatientCard } from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function DoctorRecords({ page }) {
  const { t } = useTranslation()
  const { requests, patientProfile, patientConsent } = useEmergencyStore()

  const heading = page === 'Shared records' ? t('doctorRecords.sharedTitle') : t('doctorRecords.homeTitle')

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{heading}</h1>
        <p className="mt-2 max-w-2xl text-ink/70">{t('doctorRecords.subtitle')}</p>
      </div>

      {/* Current patient profile consent status */}
      <section className="rounded-2xl border border-ink/15 bg-white p-5">
        <div className="flex items-center gap-2 font-display text-base font-bold">
          <Stethoscope size={18} className="text-teal" />
          {t('doctorRecords.sharingStatus', { name: patientProfile.name })}
        </div>
        {patientConsent.shareWithDoctor ? (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink/80">
            <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-teal-dark">
              <ShieldCheck size={13} /> {t('doctorRecords.doctorAuthorised')}
            </span>
            <span>{t('doctorRecords.bloodGroup')} <strong>{patientProfile.bloodGroup}</strong></span>
            <span>{t('doctorRecords.conditions')} <strong>{patientProfile.chronicConditions || t('doctorRecords.none')}</strong></span>
            <span>{t('doctorRecords.allergies')} <strong>{patientProfile.allergies || t('doctorRecords.none')}</strong></span>
          </div>
        ) : (
          <p className="mt-3 flex items-center gap-2 text-sm text-ink/65">
            <Lock size={15} /> {t('doctorRecords.notAuthorised')}
          </p>
        )}
      </section>

      {/* Incoming emergency hand-overs */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">{t('doctorRecords.handoversHeading')}</h2>
        {requests.map((req) => (
          <article key={req.id} className="space-y-3 rounded-2xl border border-ink/15 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-ink/60">{req.id}</span>
                <h3 className="font-display text-lg font-bold">
                  {(req.categoryId && t(`triageEngine.categories.${req.categoryId}`)) || req.category}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <SeverityBadge level={req.severity} />
                <StatusBadge status={req.status} />
              </div>
            </div>
            <p className="text-sm text-ink/80">{req.symptoms}</p>
            <p className="text-xs text-ink/70">
              {t('doctorRecords.destinationLabel')} <strong>{req.hospitalName}</strong>
              {req.responderNotes ? ` ${t('doctorRecords.responderNote', { note: req.responderNotes })}` : ''}
            </p>
            <AuthorisedPatientCard authorisedInfo={req.authorisedInfo} />
          </article>
        ))}
      </div>
    </div>
  )
}
