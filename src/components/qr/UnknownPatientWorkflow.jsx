import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Crosshair, ShieldAlert } from 'lucide-react'
import { useQrStore } from '../../store/useQrStore.js'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { useTranslation } from '../../lib/useTranslation.js'

export default function UnknownPatientWorkflow({ initialReason = '' }) {
  const { t } = useTranslation()
  const { createUnknownPatientRecord, unknownPatients } = useQrStore()
  const { submitEmergencyRequest } = useEmergencyStore()

  const [approximateAge, setApproximateAge] = useState('')
  const [accidentLocation, setAccidentLocation] = useState('')
  const [conditionKey, setConditionKey] = useState('unconscious')
  const [visibleInjuries, setVisibleInjuries] = useState('')
  const [emergencyNotes, setEmergencyNotes] = useState(initialReason || '')
  const [saving, setSaving] = useState(false)
  const [errorKey, setErrorKey] = useState('')
  const [createdRecord, setCreatedRecord] = useState(null)

  const handleAttachGps = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setAccidentLocation(
          `GPS ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`
        )
      },
      () => {
        setAccidentLocation((prev) => prev || 'Ring Road / Highway Junction')
      },
      { timeout: 6000 }
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorKey('')
    if (!accidentLocation.trim() || !visibleInjuries.trim()) {
      setErrorKey('unknownPatient.validationError')
      return
    }
    const conditionText = t(`unknownPatient.conditions.${conditionKey}`)
    setSaving(true)
    try {
      const { record } = await createUnknownPatientRecord({
        approximate_age: approximateAge.trim(),
        accident_location: accidentLocation.trim(),
        patient_condition: conditionText,
        visible_injuries: visibleInjuries.trim(),
        emergency_notes: emergencyNotes.trim(),
      })
      submitEmergencyRequest({
        categoryId: 'unconscious',
        categoryLabel: `Unknown Patient (${record.temp_patient_id})`,
        symptoms: `Condition: ${record.patient_condition}. Visible injuries: ${record.visible_injuries}. ${record.emergency_notes}`,
        severity: 'High',
        reasons: ['Unidentified emergency victim — immediate trauma/emergency priority', 'Medical profile unavailable'],
        location: { lat: 12.3051, lng: 76.6552, label: record.accident_location, district: 'Mysuru', source: 'manual' },
        hospitalId: 'hosp-mys-kr',
        hospitalName: 'K.R. Hospital (Mysuru District Hospital)',
      })
      setCreatedRecord(record)
    } catch (err) {
      setErrorKey(err.message || 'unknownPatient.validationError')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-pulse/40 bg-pulse-soft p-5">
        <div className="flex items-start gap-3">
          <AlertCircle size={24} className="mt-0.5 shrink-0 text-pulse-dark" />
          <div>
            <h2 className="font-display text-xl font-bold text-pulse-dark">
              {t('unknownPatient.heading')}
            </h2>
            <p className="mt-1 text-sm font-medium text-pulse-dark">
              {t('unknownPatient.noDelayWarning')}
            </p>
          </div>
        </div>

        <dl className="mt-4 grid gap-3 rounded-xl bg-white/80 p-3.5 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs font-semibold text-ink/60">{t('unknownPatient.bloodGroup')}</dt>
            <dd className="font-bold text-ink">{t('unknownPatient.unknownVal')}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink/60">{t('unknownPatient.allergies')}</dt>
            <dd className="font-bold text-ink">{t('unknownPatient.unknownVal')}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink/60">{t('unknownPatient.medicalHistory')}</dt>
            <dd className="font-bold text-ink">{t('unknownPatient.unknownVal')}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink/60">{t('unknownPatient.emergencyContact')}</dt>
            <dd className="font-bold text-pulse-dark">{t('unknownPatient.unavailableVal')}</dd>
          </div>
        </dl>
      </div>

      {createdRecord ? (
        <div className="space-y-3 rounded-2xl border border-teal/30 bg-white p-5">
          <div className="flex items-center gap-2 text-teal-dark">
            <CheckCircle2 size={22} />
            <h3 className="font-display text-lg font-bold">
              {t('unknownPatient.createdTitle', { id: createdRecord.temp_patient_id })}
            </h3>
          </div>
          <p className="text-sm text-ink/80">
            {t('unknownPatient.conditionSummary', {
              condition: createdRecord.patient_condition,
              location: createdRecord.accident_location,
            })}
          </p>
          <p className="text-sm text-ink/80">
            {t('unknownPatient.injuriesSummary', { injuries: createdRecord.visible_injuries })}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/responder/active"
              className="rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark"
            >
              {t('unknownPatient.coordinateLink')}
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreatedRecord(null)
                setVisibleInjuries('')
                setEmergencyNotes('')
              }}
              className="rounded-xl border border-ink/20 px-4 py-2 text-sm font-semibold text-ink"
            >
              {t('unknownPatient.createAnotherBtn')}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-ink/15 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold">{t('unknownPatient.formHeading')}</h3>
            <span className="rounded-lg bg-mist px-2.5 py-1 font-mono text-xs font-semibold text-teal-dark">
              {t('unknownPatient.tempIdBadge')}
            </span>
          </div>

          {errorKey && (
            <div className="rounded-xl border border-pulse/30 bg-pulse-soft p-3 text-sm text-pulse-dark">
              {t(errorKey)}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink">
              {t('unknownPatient.approxAge')}
              <input
                type="text"
                value={approximateAge}
                onChange={(e) => setApproximateAge(e.target.value)}
                placeholder={t('unknownPatient.approxAgePlaceholder')}
                className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
              />
            </label>

            <label className="block text-sm font-medium text-ink">
              {t('unknownPatient.conditionLabel')}
              <select
                value={conditionKey}
                onChange={(e) => setConditionKey(e.target.value)}
                className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-sm"
              >
                {['unconscious', 'critical', 'disoriented', 'stable'].map((k) => (
                  <option key={k} value={k}>{t(`unknownPatient.conditions.${k}`)}</option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-ink">{t('unknownPatient.locationLabel')}</label>
              <button
                type="button"
                onClick={handleAttachGps}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal hover:underline"
              >
                <Crosshair size={13} /> {t('unknownPatient.useGps')}
              </button>
            </div>
            <input
              type="text"
              required
              value={accidentLocation}
              onChange={(e) => setAccidentLocation(e.target.value)}
              placeholder={t('unknownPatient.locationPlaceholder')}
              className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
            />
          </div>

          <label className="block text-sm font-medium text-ink">
            {t('unknownPatient.injuriesLabel')}
            <input
              type="text"
              required
              value={visibleInjuries}
              onChange={(e) => setVisibleInjuries(e.target.value)}
              placeholder={t('unknownPatient.injuriesPlaceholder')}
              className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-ink">
            {t('unknownPatient.notesLabel')}
            <textarea
              rows={2}
              value={emergencyNotes}
              onChange={(e) => setEmergencyNotes(e.target.value)}
              placeholder={t('unknownPatient.notesPlaceholder')}
              className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-pulse px-5 py-2.5 text-sm font-semibold text-white hover:bg-pulse-dark disabled:opacity-60"
          >
            {saving ? t('unknownPatient.savingBtn') : t('unknownPatient.submitBtn')}
          </button>
        </form>
      )}

      {unknownPatients.length > 0 && (
        <div className="rounded-2xl border border-ink/15 bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink/65">
            <ShieldAlert size={14} className="text-teal" /> {t('unknownPatient.recentHeading', { count: unknownPatients.length })}
          </p>
          <ul className="mt-2 space-y-2 text-xs">
            {unknownPatients.slice(0, 4).map((u) => (
              <li key={u.temp_patient_id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper px-3 py-2">
                <span>
                  <strong className="font-mono text-ink">{u.temp_patient_id}</strong> · {u.patient_condition} · {u.accident_location}
                </span>
                <span className="text-ink/60">{u.visible_injuries}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
