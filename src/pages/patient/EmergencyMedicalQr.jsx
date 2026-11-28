import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Edit3,
  History,
  Lock,
  QrCode,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Power,
} from 'lucide-react'
import { useQrStore } from '../../store/useQrStore.js'
import EmergencyMedicalCard from '../../components/qr/EmergencyMedicalCard.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']
const PHONE_PATTERN = /^\+?[\d\s\-()]{10,16}$/

function isValidPhone(val) {
  const digits = String(val || '').replace(/\D/g, '')
  return PHONE_PATTERN.test(String(val || '').trim()) && digits.length >= 10 && digits.length <= 13
}

function initialFormState(profile) {
  return {
    full_name: profile?.full_name || '',
    age_or_dob: profile?.age_or_dob || '',
    gender: profile?.gender || '',
    mobile_number: profile?.mobile_number || '',
    address: profile?.address || '',
    blood_group: profile?.blood_group || 'O+',
    allergies: profile?.allergies || '',
    medical_conditions: profile?.medical_conditions || '',
    current_medications: profile?.current_medications || '',
    previous_surgeries: profile?.previous_surgeries || '',
    medical_notes: profile?.medical_notes || '',
    emergency_contact_name: profile?.emergency_contact_name || '',
    emergency_relationship: profile?.emergency_relationship || 'Spouse',
    emergency_contact_phone: profile?.emergency_contact_phone || '',
    secondary_emergency_phone: profile?.secondary_emergency_phone || '',
    consent: {
      share_address: profile?.consent?.share_address ?? false,
      share_surgeries: profile?.consent?.share_surgeries ?? true,
      share_notes: profile?.consent?.share_notes ?? true,
      share_secondary_contact: profile?.consent?.share_secondary_contact ?? true,
    },
  }
}

export default function EmergencyMedicalQr() {
  const { t } = useTranslation()
  const {
    myProfile,
    auditLogs,
    storageSource,
    saveMyProfile,
    syncMyProfileFromBackend,
    refreshAuditLogs,
    regenerateMyQrId,
    toggleMyQrActive,
  } = useQrStore()

  const [form, setForm] = useState(() => initialFormState(myProfile))
  const [editing, setEditing] = useState(!myProfile)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState(null)
  const [confirmRegen, setConfirmRegen] = useState(false)

  useEffect(() => {
    syncMyProfileFromBackend().then((fresh) => {
      if (fresh) {
        setForm(initialFormState(fresh))
        refreshAuditLogs(fresh.qr_id)
      }
    })
  }, [])

  const validate = () => {
    const next = {}
    if (form.full_name.trim().length < 2) next.full_name = 'qrPage.validation.fullName'
    if (!form.age_or_dob.trim()) next.age_or_dob = 'qrPage.validation.ageDob'
    if (!isValidPhone(form.mobile_number)) next.mobile_number = 'qrPage.validation.mobile'
    if (!form.blood_group) next.blood_group = 'qrPage.validation.bloodGroup'
    if (!form.allergies.trim()) next.allergies = 'qrPage.validation.allergies'
    if (!form.medical_conditions.trim()) next.medical_conditions = 'qrPage.validation.conditions'
    if (!form.current_medications.trim()) next.current_medications = 'qrPage.validation.medications'
    if (form.emergency_contact_name.trim().length < 2) next.emergency_contact_name = 'qrPage.validation.contactName'
    if (form.emergency_relationship.trim().length < 2) next.emergency_relationship = 'qrPage.validation.relationship'
    if (!isValidPhone(form.emergency_contact_phone)) {
      next.emergency_contact_phone = 'qrPage.validation.contactPhone'
    }
    if (form.secondary_emergency_phone.trim() && !isValidPhone(form.secondary_emergency_phone)) {
      next.secondary_emergency_phone = 'qrPage.validation.secondaryPhone'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBanner(null)
    if (!validate()) return

    setSaving(true)
    try {
      const { profile, source } = await saveMyProfile(form)
      setForm(initialFormState(profile))
      setEditing(false)
      setBanner({
        key: source === 'backend' ? 'qrPage.savedBackend' : 'qrPage.savedLocal',
        vars: { qrId: profile.qr_id },
      })
    } catch (err) {
      setErrors({ submitRaw: err.message || t('qrPage.validation.submitFallback') })
    } finally {
      setSaving(false)
    }
  }

  const handleRegenerate = async () => {
    const updated = await regenerateMyQrId()
    if (updated) {
      setBanner({ key: 'qrPage.regenBanner', vars: { qrId: updated.qr_id } })
      setConfirmRegen(false)
    }
  }

  const handleToggleActive = async () => {
    if (!myProfile) return
    const updated = await toggleMyQrActive(!myProfile.is_active)
    if (updated) {
      setBanner({
        key: updated.is_active ? 'qrPage.activatedBanner' : 'qrPage.deactivatedBanner',
        vars: { qrId: updated.qr_id },
      })
    }
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('qrPage.title')}</h1>
          <p className="mt-2 max-w-2xl text-ink/70">
            {t('qrPage.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/scan-qr"
            className="inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-teal hover:text-teal"
          >
            <ScanLine size={16} /> {t('qrPage.scanBtn')}
          </Link>
          {myProfile && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
            >
              <Edit3 size={16} /> {t('qrPage.editProfileBtn')}
            </button>
          )}
        </div>
      </div>

      {banner && (
        <div className="flex items-center gap-2 rounded-xl border border-teal/30 bg-mist p-3.5 text-sm font-medium text-teal-dark">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{t(banner.key, banner.vars)}</span>
        </div>
      )}

      {/* Card section when profile exists */}
      {myProfile && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <QrCode size={20} className="text-teal" /> {t('qrPage.myCardHeading')}
            </h2>
            <span className="text-xs text-ink/60">
              {storageSource === 'backend' ? t('qrPage.storageBackend') : t('qrPage.storageLocal')}
            </span>
          </div>

          <EmergencyMedicalCard profile={myProfile} />

          {/* Security & lifecycle controls */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-white p-4">
            <div className="text-xs text-ink/75">
              <p className="font-semibold text-ink">{t('qrPage.privacyTitle')}</p>
              <p>{t('qrPage.privacyDesc', { qrId: myProfile.qr_id })}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleActive}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  myProfile.is_active
                    ? 'border-amber-ink/30 bg-amber-soft text-amber-ink'
                    : 'border-teal/30 bg-mist text-teal-dark'
                }`}
              >
                <Power size={13} /> {myProfile.is_active ? t('qrPage.deactivateQr') : t('qrPage.reactivateQr')}
              </button>

              {confirmRegen ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleRegenerate}
                    className="rounded-lg bg-pulse px-3 py-1.5 text-xs font-semibold text-white hover:bg-pulse-dark"
                  >
                    {t('qrPage.confirmInvalidate')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRegen(false)}
                    className="rounded-lg border border-ink/20 px-2.5 py-1.5 text-xs"
                  >
                    {t('qrPage.cancel')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmRegen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ink/20 bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-pulse hover:text-pulse-dark"
                >
                  <RefreshCw size={13} /> {t('qrPage.regenerateQr')}
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Profile Form */}
      {editing && (
        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
            <div>
              <h2 className="font-display text-xl font-bold">
                {myProfile ? t('qrPage.updateFormTitle') : t('qrPage.createFormTitle')}
              </h2>
              <p className="text-xs text-ink/65">
                {myProfile
                  ? t('qrPage.updateFormDesc', { qrId: myProfile.qr_id })
                  : t('qrPage.createFormDesc')}
              </p>
            </div>
            {myProfile && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-xs font-semibold text-ink/65 hover:text-ink"
              >
                {t('qrPage.cancelEditing')}
              </button>
            )}
          </div>

          {errors.submitRaw && (
            <div className="rounded-xl border border-pulse/30 bg-pulse-soft p-3 text-sm text-pulse-dark">
              {errors.submitRaw}
            </div>
          )}

          {/* 1. Personal Information */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-teal-dark">{t('qrPage.section1')}</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.fullName')}</span>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.full_name && <span className="mt-1 block text-xs text-pulse-dark">{t(errors.full_name)}</span>}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.ageDob')}</span>
                <input
                  type="text"
                  value={form.age_or_dob}
                  onChange={(e) => setForm({ ...form, age_or_dob: e.target.value })}
                  placeholder={t('qrPage.ageDobPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.age_or_dob && <span className="mt-1 block text-xs text-pulse-dark">{t(errors.age_or_dob)}</span>}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.gender')}</span>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="">{t('qrPage.genderOptions.none')}</option>
                  <option value="Female">{t('qrPage.genderOptions.Female')}</option>
                  <option value="Male">{t('qrPage.genderOptions.Male')}</option>
                  <option value="Non-binary">{t('qrPage.genderOptions.Non-binary')}</option>
                  <option value="Other">{t('qrPage.genderOptions.Other')}</option>
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.mobile')}</span>
                <input
                  type="tel"
                  value={form.mobile_number}
                  onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
                  placeholder={t('qrPage.mobilePlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.mobile_number && <span className="mt-1 block text-xs text-pulse-dark">{t(errors.mobile_number)}</span>}
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="font-medium">{t('qrPage.address')}</span>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={t('qrPage.addressPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
              </label>
            </div>
          </div>

          {/* 2. Medical Information */}
          <div className="space-y-3 border-t border-ink/10 pt-5">
            <h3 className="font-display text-base font-bold text-teal-dark">{t('qrPage.section2')}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.bloodGroup')}</span>
                <select
                  value={form.blood_group}
                  onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-sm"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg === 'Unknown' ? t('common.badges.unknown') : bg}</option>
                  ))}
                </select>
                {errors.blood_group && <span className="mt-1 block text-xs text-pulse-dark">{t(errors.blood_group)}</span>}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.allergies')}</span>
                <input
                  type="text"
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  placeholder={t('qrPage.allergiesPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.allergies && <span className="mt-1 block text-xs text-pulse-dark">{t(errors.allergies)}</span>}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.conditions')}</span>
                <input
                  type="text"
                  value={form.medical_conditions}
                  onChange={(e) => setForm({ ...form, medical_conditions: e.target.value })}
                  placeholder={t('qrPage.conditionsPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.medical_conditions && (
                  <span className="mt-1 block text-xs text-pulse-dark">{t(errors.medical_conditions)}</span>
                )}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.medications')}</span>
                <input
                  type="text"
                  value={form.current_medications}
                  onChange={(e) => setForm({ ...form, current_medications: e.target.value })}
                  placeholder={t('qrPage.medicationsPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.current_medications && (
                  <span className="mt-1 block text-xs text-pulse-dark">{t(errors.current_medications)}</span>
                )}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.surgeries')}</span>
                <input
                  type="text"
                  value={form.previous_surgeries}
                  onChange={(e) => setForm({ ...form, previous_surgeries: e.target.value })}
                  placeholder={t('qrPage.surgeriesPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.notes')}</span>
                <input
                  type="text"
                  value={form.medical_notes}
                  onChange={(e) => setForm({ ...form, medical_notes: e.target.value })}
                  placeholder={t('qrPage.notesPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
              </label>
            </div>
          </div>

          {/* 3. Emergency Contact Information */}
          <div className="space-y-3 border-t border-ink/10 pt-5">
            <h3 className="font-display text-base font-bold text-teal-dark">{t('qrPage.section3')}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.contactName')}</span>
                <input
                  type="text"
                  value={form.emergency_contact_name}
                  onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.emergency_contact_name && (
                  <span className="mt-1 block text-xs text-pulse-dark">{t(errors.emergency_contact_name)}</span>
                )}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.relationship')}</span>
                <input
                  type="text"
                  value={form.emergency_relationship}
                  onChange={(e) => setForm({ ...form, emergency_relationship: e.target.value })}
                  placeholder={t('qrPage.relationshipPlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.emergency_relationship && (
                  <span className="mt-1 block text-xs text-pulse-dark">{t(errors.emergency_relationship)}</span>
                )}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.contactPhone')}</span>
                <input
                  type="tel"
                  value={form.emergency_contact_phone}
                  onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })}
                  placeholder={t('qrPage.contactPhonePlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.emergency_contact_phone && (
                  <span className="mt-1 block text-xs text-pulse-dark">{t(errors.emergency_contact_phone)}</span>
                )}
              </label>

              <label className="block text-sm">
                <span className="font-medium">{t('qrPage.secondaryPhone')}</span>
                <input
                  type="tel"
                  value={form.secondary_emergency_phone}
                  onChange={(e) => setForm({ ...form, secondary_emergency_phone: e.target.value })}
                  placeholder={t('qrPage.secondaryPhonePlaceholder')}
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2 text-sm"
                />
                {errors.secondary_emergency_phone && (
                  <span className="mt-1 block text-xs text-pulse-dark">{t(errors.secondary_emergency_phone)}</span>
                )}
              </label>
            </div>
          </div>

          {/* 4. Emergency Access Privacy Controls */}
          <div className="space-y-3 rounded-2xl border border-ink/15 bg-paper p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Lock size={15} className="text-teal" />
              {t('qrPage.section4')}
            </div>
            <p className="text-xs text-ink/70">{t('qrPage.section4Desc')}</p>
            <div className="grid gap-2 text-xs sm:grid-cols-2">
              {['share_address', 'share_surgeries', 'share_notes', 'share_secondary_contact'].map((optKey) => (
                <label key={optKey} className="flex cursor-pointer items-center gap-2 rounded-lg border border-ink/10 bg-white px-3 py-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form.consent[optKey])}
                    onChange={(e) =>
                      setForm({ ...form, consent: { ...form.consent, [optKey]: e.target.checked } })
                    }
                    className="h-4 w-4 accent-teal"
                  />
                  <span className="font-medium text-ink">{t(`qrPage.consentOptions.${optKey}`)}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-pulse px-6 py-3 text-sm font-semibold text-white hover:bg-pulse-dark disabled:opacity-60"
          >
            <ShieldCheck size={18} />
            {saving
              ? t('qrPage.savingBtn')
              : myProfile
              ? t('qrPage.saveUpdateBtn')
              : t('qrPage.saveCreateBtn')}
          </button>
        </form>
      )}

      {/* Audit log transparency */}
      {myProfile && auditLogs.length > 0 && (
        <section className="no-print rounded-2xl border border-ink/15 bg-white p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <History size={17} className="text-teal" /> {t('qrPage.auditHeading')}
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {auditLogs.slice(0, 8).map((log) => (
              <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper px-3 py-2">
                <span>
                  <span className="rounded bg-mist px-1.5 py-0.5 font-mono font-semibold text-teal-dark">{log.action}</span>
                  <span className="ml-2 text-ink/85">{log.detail}</span>
                </span>
                <span className="font-mono text-ink/55">{new Date(log.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
