import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Hospital,
  PhoneCall,
  ShieldAlert,
  UserCheck,
  Pill,
  FileText,
} from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { useTranslation } from '../../lib/useTranslation.js'

export default function EmergencyAccessView({ data, source, onRescan }) {
  const { t } = useTranslation()
  const { requests, activeCaseId, updateResponderNotes, submitEmergencyRequest } = useEmergencyStore()
  const [sharedToHospital, setSharedToHospital] = useState(false)
  const [sharedCaseId, setSharedCaseId] = useState(null)

  if (!data) return null

  const isVerified = data.verification_status === 'Clinically verified'
  const activeCase = requests.find((r) => r.id === activeCaseId && r.status !== 'Declined')

  const handleShareWithHospital = () => {
    const medicalAlertSummary =
      `[QR Medical ID ${data.qr_id} - ${data.verification_status}] ` +
      `Patient: ${data.full_name} (${data.age_or_dob}) | ` +
      `Blood Group: ${data.blood_group} | ` +
      `Allergies: ${data.allergies} | ` +
      `Conditions: ${data.medical_conditions} | ` +
      `Meds: ${data.current_medications} | ` +
      `Emergency Contact: ${data.emergency_contact_name} (${data.emergency_relationship}) ${data.emergency_contact_phone}`

    if (activeCase) {
      const merged = activeCase.responderNotes
        ? `${activeCase.responderNotes}\n${medicalAlertSummary}`
        : medicalAlertSummary
      updateResponderNotes(activeCase.id, merged)
      setSharedCaseId(activeCase.id)
    } else {
      const created = submitEmergencyRequest({
        categoryId: 'unconscious',
        categoryLabel: `QR Scan Hand-over (${data.full_name})`,
        symptoms: medicalAlertSummary,
        severity: 'High',
        reasons: ['Emergency Medical QR scanned by responder', `Blood group ${data.blood_group} (${data.verification_status})`],
        location: { lat: 12.3051, lng: 76.6552, label: 'Scanned on scene', district: 'Mysuru', source: 'manual' },
        hospitalId: 'hosp-mys-kr',
        hospitalName: 'Nearest District Emergency Wing',
      })
      setSharedCaseId(created.id)
    }
    setSharedToHospital(true)
  }

  return (
    <div className="space-y-5">
      {/* Top verification / warning banner */}
      <div className="rounded-2xl border border-amber-ink/30 bg-amber-soft p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-ink" />
            <div className="text-sm text-amber-ink">
              <p className="font-bold">{t('emergencyAccess.defaultWarning')}</p>
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${
              isVerified
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-amber-ink/35 bg-white text-amber-ink'
            }`}
          >
            {isVerified ? t('emergencyAccess.clinicallyVerified') : t('emergencyAccess.selfReported')}
          </span>
        </div>
      </div>

      {/* Immediate critical medical alerts — visible above the fold without scrolling */}
      <section aria-label="Critical medical alerts" className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-pulse bg-pulse-soft p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-pulse-dark">{t('emergencyAccess.bloodGroup')}</p>
          <p className="mt-1 font-display text-4xl font-bold text-pulse-dark">{data.blood_group}</p>
          <p className="mt-1 text-[11px] font-semibold text-pulse-dark/80">
            {isVerified ? t('emergencyAccess.clinicallyVerified') : t('emergencyAccess.verifyTransfusion')}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-pulse/40 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-pulse-dark">{t('emergencyAccess.allergies')}</p>
          <p className="mt-1.5 font-display text-lg font-bold leading-snug text-ink">{data.allergies}</p>
        </div>

        <div className="rounded-2xl border border-ink/20 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-ink/60">{t('emergencyAccess.medicalCondition')}</p>
          <p className="mt-1.5 font-display text-lg font-bold leading-snug text-ink">{data.medical_conditions}</p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border-2 border-teal bg-mist p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-dark">
              {t('emergencyAccess.emergencyContact', { rel: data.emergency_relationship })}
            </p>
            <p className="mt-1 font-display text-lg font-bold text-ink">{data.emergency_contact_name}</p>
            <p className="text-xs font-semibold text-teal-dark">{data.emergency_contact_phone}</p>
          </div>
          <a
            href={`tel:${data.emergency_contact_phone}`}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-teal px-3 py-2.5 text-sm font-bold text-white hover:bg-teal-dark"
          >
            <PhoneCall size={16} /> {t('emergencyAccess.callEmergencyContact')}
          </a>
        </div>
      </section>

      {/* Secondary details */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink/15 bg-white p-5">
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <UserCheck size={18} className="text-teal" /> {t('emergencyAccess.patientIdentHeading')}
            </h2>
            <span className="font-mono text-xs text-ink/60">{data.public_patient_id}</span>
          </div>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink/60">{t('emergencyAccess.fullName')}</dt>
              <dd className="font-semibold text-ink">{data.full_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink/60">{t('emergencyAccess.ageDob')}</dt>
              <dd className="font-semibold text-ink">
                {data.age_or_dob}{data.gender ? ` · ${data.gender}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink/60">{t('emergencyAccess.patientPhone')}</dt>
              <dd>
                <a href={`tel:${data.mobile_number}`} className="font-semibold text-teal hover:underline">
                  {data.mobile_number}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink/60">{t('emergencyAccess.qrIdentifier')}</dt>
              <dd className="font-mono text-xs font-semibold text-ink">{data.qr_id}</dd>
            </div>
            {data.address && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-ink/60">{t('emergencyAccess.authorisedAddress')}</dt>
                <dd className="text-ink/85">{data.address}</dd>
              </div>
            )}
            {data.secondary_emergency_phone && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-ink/60">{t('emergencyAccess.secondaryContact')}</dt>
                <dd>
                  <a href={`tel:${data.secondary_emergency_phone}`} className="font-semibold text-teal hover:underline">
                    {data.secondary_emergency_phone}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section className="space-y-3 rounded-2xl border border-ink/15 bg-white p-5">
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Pill size={18} className="text-teal" /> {t('emergencyAccess.medsNotesHeading')}
            </h2>
            <span className="text-[11px] font-medium text-ink/60">
              {source === 'backend' ? t('emergencyAccess.backendAuditLogged') : t('emergencyAccess.localSimulatedAccess')}
            </span>
          </div>

          <div className="text-sm">
            <p className="text-xs font-semibold text-ink/60">{t('emergencyAccess.currentMeds')}</p>
            <p className="mt-0.5 text-ink">{data.current_medications}</p>
          </div>

          {data.previous_surgeries && (
            <div className="text-sm">
              <p className="text-xs font-semibold text-ink/60">{t('emergencyAccess.prevSurgeries')}</p>
              <p className="mt-0.5 text-ink">{data.previous_surgeries}</p>
            </div>
          )}

          {data.medical_notes && (
            <div className="rounded-xl border border-ink/10 bg-paper p-3 text-sm">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink/70">
                <FileText size={13} /> {t('emergencyAccess.medicalNotes')}
              </p>
              <p className="mt-1 text-ink/85">{data.medical_notes}</p>
            </div>
          )}
        </section>
      </div>

      {/* Responder hand-over actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleShareWithHospital}
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
          >
            <Hospital size={16} />
            {activeCase
              ? t('emergencyAccess.shareWithHospitalCase', { id: activeCase.id })
              : t('emergencyAccess.attachToActiveCase')}
          </button>

          {onRescan && (
            <button
              type="button"
              onClick={onRescan}
              className="rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink hover:border-teal hover:text-teal"
            >
              {t('emergencyAccess.scanAnother')}
            </button>
          )}
        </div>

        {sharedToHospital && (
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-dark">
            <CheckCircle2 size={16} />
            <span>{t('emergencyAccess.attachedConfirm', { id: sharedCaseId })}</span>
            <Link to="/responder/active" className="underline">
              {t('emergencyAccess.openActiveCase')}
            </Link>
          </div>
        )}
      </div>

      <p className="flex items-center gap-2 text-xs text-ink/60">
        <ShieldAlert size={14} />
        {t('emergencyAccess.auditFooter')}
      </p>
    </div>
  )
}
