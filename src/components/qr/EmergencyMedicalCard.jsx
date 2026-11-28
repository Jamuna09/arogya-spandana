import { useEffect, useState } from 'react'
import { Download, Printer, QrCode, ShieldAlert, Phone, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buildQrScanUrl, downloadMedicalCardPng, generateQrDataUrl } from '../../lib/qrUtils.js'
import { useTranslation } from '../../lib/useTranslation.js'

export default function EmergencyMedicalCard({ profile }) {
  const { t } = useTranslation()
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let cancelled = false
    if (!profile?.qr_id) return undefined
    const targetUrl = buildQrScanUrl(profile.qr_id)
    generateQrDataUrl(targetUrl).then((url) => {
      if (!cancelled) setQrDataUrl(url)
    })
    return () => {
      cancelled = true
    }
  }, [profile?.qr_id])

  if (!profile) return null

  const handleDownload = async () => {
    if (!qrDataUrl) return
    setDownloading(true)
    try {
      await downloadMedicalCardPng(profile, qrDataUrl)
    } finally {
      setDownloading(false)
    }
  }

  const verificationLabel =
    profile.verification_status === 'Clinically verified'
      ? t('emergencyAccess.clinicallyVerified')
      : t('qrCard.selfReported')

  return (
    <div className="space-y-4">
      <div className="print-medical-card overflow-hidden rounded-2xl border border-ink/20 bg-white shadow-[0_12px_32px_-16px_rgba(16,38,46,0.28)]">
        {/* Card header */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-teal px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <svg width="32" height="32" viewBox="0 0 34 34" aria-hidden="true">
              <rect width="34" height="34" rx="8" fill="#FFFFFF" />
              <path d="M4 18h6l3-7 5 14 3-7h9" fill="none" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <p className="font-display text-base font-bold leading-tight">Arogya Spandhana</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-mist">{t('qrCard.title')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              profile.is_active ? 'bg-pulse text-white' : 'bg-white/20 text-white'
            }`}>
              {profile.is_active ? t('qrCard.active') : t('qrCard.deactivated')}
            </span>
            <span className="rounded-lg bg-white/15 px-2.5 py-1 font-mono text-xs font-semibold">
              {profile.qr_id}
            </span>
          </div>
        </div>

        {/* Card body */}
        <div className="grid gap-5 p-5 sm:grid-cols-[1.25fr_0.75fr] sm:items-center">
          <div className="space-y-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/55">
                {t('qrCard.patientLabel', { status: verificationLabel })}
              </p>
              <h3 className="font-display text-2xl font-bold text-ink">{profile.full_name}</h3>
              <p className="text-xs text-ink/70">
                {t('qrCard.ageIdLine', { age: profile.age_or_dob })} <span className="font-mono">{profile.public_patient_id}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-pulse/30 bg-pulse-soft px-3.5 py-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-pulse-dark">{t('qrCard.bloodGroup')}</p>
                <p className="font-display text-xl font-bold text-pulse-dark">{profile.blood_group}</p>
              </div>
              <div className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-paper px-3.5 py-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink/60">{t('qrCard.emergencyContact')}</p>
                <p className="truncate text-sm font-bold text-ink">
                  {profile.emergency_contact_name} ({profile.emergency_relationship})
                </p>
                <p className="flex items-center gap-1 text-xs font-semibold text-teal-dark">
                  <Phone size={12} /> {profile.emergency_contact_phone}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-ink/10 bg-paper p-3 text-xs">
              <div>
                <span className="font-bold uppercase tracking-wide text-pulse-dark">{t('qrCard.allergiesLabel')}</span>
                <span className="font-semibold text-ink">{profile.allergies}</span>
              </div>
              <div>
                <span className="font-bold uppercase tracking-wide text-ink/70">{t('qrCard.conditionsLabel')}</span>
                <span className="text-ink">{profile.medical_conditions}</span>
              </div>
            </div>
          </div>

          {/* QR Code side */}
          <div className="flex flex-col items-center rounded-2xl border border-ink/15 bg-paper p-4 text-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={t('qrCard.qrAlt', { name: profile.full_name })}
                className="h-44 w-44 rounded-lg bg-white p-1.5 shadow-sm"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center rounded-lg bg-white text-ink/40">
                <QrCode size={48} />
              </div>
            )}
            <p className="mt-2.5 text-xs font-bold text-ink">{t('qrCard.scanInstruction')}</p>
            <p className="mt-0.5 font-mono text-[11px] text-teal-dark">{profile.qr_id}</p>
          </div>
        </div>

        {/* Footer note */}
        <div className="flex items-start gap-2 border-t border-ink/10 bg-mist/60 px-5 py-2.5 text-[11px] text-ink/75">
          <ShieldAlert size={14} className="mt-0.5 shrink-0 text-teal" />
          <span>{t('qrCard.footerNote')}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="no-print flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!qrDataUrl || downloading}
          className="inline-flex items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-60"
        >
          <Download size={16} /> {downloading ? t('qrCard.preparingPng') : t('qrCard.downloadPng')}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-teal hover:text-teal"
        >
          <Printer size={16} /> {t('qrCard.printCard')}
        </button>

        <Link
          to={`/scan-qr/${profile.qr_id}`}
          className="inline-flex items-center gap-2 rounded-xl border border-teal/30 bg-mist px-4 py-2.5 text-sm font-semibold text-teal-dark hover:bg-teal/15"
        >
          <ExternalLink size={16} /> {t('qrCard.previewResponder')}
        </Link>
      </div>
    </div>
  )
}
