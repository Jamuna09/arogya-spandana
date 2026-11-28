import { AlertTriangle, ShieldCheck, MapPin, ExternalLink, Lock, UserCheck, Phone } from 'lucide-react'
import { useTranslation } from '../lib/useTranslation.js'

const SEVERITY_STYLES = {
  High: 'bg-pulse-soft text-pulse-dark border-pulse/30',
  Moderate: 'bg-amber-soft text-amber-ink border-amber-ink/25',
  Low: 'bg-mist text-teal-dark border-teal/25',
}

const STATUS_STYLES = {
  Pending: 'bg-amber-soft text-amber-ink border-amber-ink/25',
  Accepted: 'bg-mist text-teal-dark border-teal/30',
  'En route': 'bg-teal/15 text-teal-dark border-teal/30',
  'On scene': 'bg-teal text-white border-teal',
  Transporting: 'bg-ink text-white border-ink',
  'Handed over': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Declined: 'bg-pulse-soft text-pulse-dark border-pulse/25',
}

export function SeverityBadge({ level }) {
  const { t } = useTranslation()
  const isHigh = level === 'High'
  const levelLabel = t(`triage.levels.${level}`) || level
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${SEVERITY_STYLES[level] || SEVERITY_STYLES.Low}`}>
      {isHigh ? <AlertTriangle size={13} /> : <ShieldCheck size={13} />}
      {t('common.badges.severityLabel', { level: levelLabel })}
    </span>
  )
}

export function StatusBadge({ status }) {
  const { t } = useTranslation()
  const statusLabel = t(`common.statuses.${status}`) || status
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status] || STATUS_STYLES.Pending}`}>
      {statusLabel}
    </span>
  )
}

export function GpsLocationCard({ location, compact = false }) {
  const { t } = useTranslation()
  if (!location) return null
  const hasCoords = typeof location.lat === 'number' && typeof location.lng === 'number'
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${location.lat},${location.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location.label || ''} ${location.district || ''} Karnataka`)}`
  const districtName = t(`common.districts.${location.district}`) || location.district

  return (
    <div className="rounded-xl border border-ink/15 bg-paper p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
            <MapPin size={17} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-ink">{location.label || t('common.badges.locationPinned')}</p>
              <span className="rounded bg-mist px-1.5 py-0.5 text-[11px] font-medium text-teal-dark">
                {location.source === 'gps' ? t('common.badges.gpsCoordinates') : t('common.badges.manualEntry')}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-ink/70">
              {t('common.badges.districtLabel')} <span className="font-medium text-ink">{districtName}</span>
              {hasCoords && (
                <span className="ml-2 font-mono text-[11px] text-ink/75">
                  ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
                </span>
              )}
            </p>
          </div>
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-ink/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-teal hover:text-teal"
        >
          {t('common.badges.openInMaps')} <ExternalLink size={12} />
        </a>
      </div>

      {!compact && hasCoords && (
        <div className="mt-3 flex items-center justify-between rounded-lg border border-teal/20 bg-mist/60 px-3 py-2 text-xs text-teal-dark">
          <span>{t('common.badges.gpsVerified')}</span>
          <span className="font-mono font-semibold">{location.lat.toFixed(5)}° N, {location.lng.toFixed(5)}° E</span>
        </div>
      )}
    </div>
  )
}

export function AuthorisedPatientCard({ authorisedInfo }) {
  const { t } = useTranslation()
  if (!authorisedInfo) return null
  const c = authorisedInfo.consent || {}

  return (
    <div className="rounded-xl border border-ink/15 bg-white p-4">
      <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-2.5">
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <UserCheck size={16} className="text-teal" />
          {t('common.badges.authorisedTitle')}
        </div>
        <span className="text-[11px] font-medium text-ink/60">{t('common.badges.consentControlled')}</span>
      </div>

      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-ink/60">{t('common.badges.identityContact')}</dt>
          {c.shareIdentity ? (
            <dd className="mt-0.5 text-ink">
              <span className="font-semibold">{authorisedInfo.name || t('common.badges.notProvided')}</span>
              {authorisedInfo.age ? `, ${authorisedInfo.age} ${t('common.badges.yearsSuffix')}` : ''}
              {authorisedInfo.phone && (
                <a href={`tel:${authorisedInfo.phone}`} className="mt-0.5 flex items-center gap-1 text-xs font-medium text-teal hover:underline">
                  <Phone size={12} /> {authorisedInfo.phone}
                </a>
              )}
            </dd>
          ) : (
            <dd className="mt-0.5 flex items-center gap-1 text-xs italic text-ink/55">
              <Lock size={12} /> {t('common.badges.notAuthorised')}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium text-ink/60">{t('common.badges.emergencyContact')}</dt>
          {c.shareEmergencyContact ? (
            <dd className="mt-0.5 text-ink">
              <span className="font-medium">{authorisedInfo.emergencyContactName || t('common.badges.notProvided')}</span>
              {authorisedInfo.emergencyContactPhone && (
                <a href={`tel:${authorisedInfo.emergencyContactPhone}`} className="mt-0.5 flex items-center gap-1 text-xs font-medium text-teal hover:underline">
                  <Phone size={12} /> {authorisedInfo.emergencyContactPhone}
                </a>
              )}
            </dd>
          ) : (
            <dd className="mt-0.5 flex items-center gap-1 text-xs italic text-ink/55">
              <Lock size={12} /> {t('common.badges.notAuthorised')}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium text-ink/60">{t('common.badges.bloodGroupConditions')}</dt>
          {c.shareMedicalSummary ? (
            <dd className="mt-0.5 text-ink">
              <span className="inline-block rounded bg-pulse-soft px-1.5 py-0.5 text-xs font-bold text-pulse-dark">
                {authorisedInfo.bloodGroup || t('common.badges.unknown')}
              </span>
              <span className="ml-2 text-xs text-ink/80">{authorisedInfo.chronicConditions || t('common.badges.noneListed')}</span>
            </dd>
          ) : (
            <dd className="mt-0.5 flex items-center gap-1 text-xs italic text-ink/55">
              <Lock size={12} /> {t('common.badges.notAuthorised')}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium text-ink/60">{t('common.badges.allergiesMeds')}</dt>
          {c.shareAllergiesAndMeds ? (
            <dd className="mt-0.5 text-xs text-ink/85">
              <div><span className="font-semibold">{t('common.badges.allergiesPrefix')}</span> {authorisedInfo.allergies || t('common.badges.noneListed')}</div>
              <div><span className="font-semibold">{t('common.badges.medsPrefix')}</span> {authorisedInfo.medications || t('common.badges.noneListed')}</div>
            </dd>
          ) : (
            <dd className="mt-0.5 flex items-center gap-1 text-xs italic text-ink/55">
              <Lock size={12} /> {t('common.badges.notAuthorised')}
            </dd>
          )}
        </div>
      </dl>
    </div>
  )
}
