import { useState } from 'react'
import { Check, Lock, ShieldCheck, RotateCcw } from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { KARNATAKA_DISTRICTS } from '../../lib/sampleData.js'
import { AuthorisedPatientCard } from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function PatientDetails() {
  const { t } = useTranslation()
  const {
    patientProfile,
    patientConsent,
    updatePatientProfile,
    updatePatientConsent,
    resetDemoData,
  } = useEmergencyStore()
  const [saved, setSaved] = useState(false)

  const handleSave = (e) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const previewSnapshot = {
    consent: patientConsent,
    name: patientConsent.shareIdentity ? patientProfile.name : '',
    age: patientConsent.shareIdentity ? patientProfile.age : '',
    phone: patientConsent.shareIdentity ? patientProfile.phone : '',
    bloodGroup: patientConsent.shareMedicalSummary ? patientProfile.bloodGroup : '',
    chronicConditions: patientConsent.shareMedicalSummary ? patientProfile.chronicConditions : '',
    allergies: patientConsent.shareAllergiesAndMeds ? patientProfile.allergies : '',
    medications: patientConsent.shareAllergiesAndMeds ? patientProfile.medications : '',
    emergencyContactName: patientConsent.shareEmergencyContact ? patientProfile.emergencyContactName : '',
    emergencyContactPhone: patientConsent.shareEmergencyContact ? patientProfile.emergencyContactPhone : '',
  }

  const consentKeys = [
    'shareIdentity',
    'shareMedicalSummary',
    'shareAllergiesAndMeds',
    'shareEmergencyContact',
    'shareWithDoctor',
  ]

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('patientDetails.title')}</h1>
          <p className="mt-2 max-w-2xl text-ink/70">
            {t('patientDetails.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-ink/20 bg-white px-3 py-2 text-xs font-semibold text-ink/75 hover:border-teal hover:text-teal"
        >
          <RotateCcw size={14} /> {t('patientDetails.resetDemo')}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold">{t('patientDetails.formTitle')}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.fullName')}</span>
              <input
                type="text"
                value={patientProfile.name}
                onChange={(e) => updatePatientProfile({ name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.age')}</span>
              <input
                type="text"
                value={patientProfile.age}
                onChange={(e) => updatePatientProfile({ age: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.phone')}</span>
              <input
                type="tel"
                value={patientProfile.phone}
                onChange={(e) => updatePatientProfile({ phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.district')}</span>
              <select
                value={patientProfile.district}
                onChange={(e) => updatePatientProfile({ district: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm"
              >
                {KARNATAKA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{t(`common.districts.${d}`) || d}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.bloodGroup')}</span>
              <select
                value={patientProfile.bloodGroup}
                onChange={(e) => updatePatientProfile({ bloodGroup: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                  <option key={bg} value={bg}>{bg === 'Unknown' ? t('common.badges.unknown') : bg}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.allergies')}</span>
              <input
                type="text"
                value={patientProfile.allergies}
                onChange={(e) => updatePatientProfile({ allergies: e.target.value })}
                placeholder={t('patientDetails.allergiesPlaceholder')}
                className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-ink">{t('patientDetails.chronicConditions')}</span>
            <input
              type="text"
              value={patientProfile.chronicConditions}
              onChange={(e) => updatePatientProfile({ chronicConditions: e.target.value })}
              placeholder={t('patientDetails.conditionsPlaceholder')}
              className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-ink">{t('patientDetails.medications')}</span>
            <input
              type="text"
              value={patientProfile.medications}
              onChange={(e) => updatePatientProfile({ medications: e.target.value })}
              placeholder={t('patientDetails.medicationsPlaceholder')}
              className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.emergencyContactName')}</span>
              <input
                type="text"
                value={patientProfile.emergencyContactName}
                onChange={(e) => updatePatientProfile({ emergencyContactName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">{t('patientDetails.emergencyContactPhone')}</span>
              <input
                type="tel"
                value={patientProfile.emergencyContactPhone}
                onChange={(e) => updatePatientProfile({ emergencyContactPhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className="rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark">
              {t('patientDetails.saveBtn')}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-teal-dark">
                <Check size={16} /> {t('patientDetails.savedMsg')}
              </span>
            )}
          </div>
        </form>

        <div className="space-y-5">
          <div className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Lock size={18} className="text-teal" />
              <h2 className="font-display text-lg font-bold">{t('patientDetails.authTitle')}</h2>
            </div>
            <p className="mt-1 text-xs text-ink/70">
              {t('patientDetails.authSubtitle')}
            </p>

            <div className="mt-4 space-y-3">
              {consentKeys.map((key) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-paper p-3 hover:border-teal/40"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(patientConsent[key])}
                    onChange={(e) => updatePatientConsent({ [key]: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-teal"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-ink">{t(`patientDetails.consentItems.${key}.label`)}</span>
                    <span className="block text-xs text-ink/65">{t(`patientDetails.consentItems.${key}.desc`)}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/60">
              <ShieldCheck size={14} className="text-teal" /> {t('patientDetails.previewLabel')}
            </p>
            <AuthorisedPatientCard authorisedInfo={previewSnapshot} />
          </div>
        </div>
      </div>
    </div>
  )
}
