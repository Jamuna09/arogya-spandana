import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Crosshair,
  PhoneCall,
  Send,
  ShieldCheck,
  BookOpen,
  CheckCircle2,
} from 'lucide-react'
import { EMERGENCY_CATEGORIES, evaluateTriage } from '../../lib/triage.js'
import { KARNATAKA_DISTRICTS } from '../../lib/sampleData.js'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { SeverityBadge } from '../../components/EmergencyBadges.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function ReportEmergency() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const {
    patientProfile,
    patientConsent,
    hospitals,
    submitEmergencyRequest,
  } = useEmergencyStore()

  const [categoryId, setCategoryId] = useState('snakebite')
  const [symptoms, setSymptoms] = useState('')
  const [criticalFlags, setCriticalFlags] = useState({
    notBreathing: false,
    unconscious: false,
    heavyBleeding: false,
    chestPain: false,
  })

  const [district, setDistrict] = useState(patientProfile.district || 'Mysuru')
  const [locationLabel, setLocationLabel] = useState(() => t('reportEmergency.defaultLandmark'))
  const [coords, setCoords] = useState({ lat: 12.3051, lng: 76.6552 })
  const [locationSource, setLocationSource] = useState('manual')
  const [gpsStatusKey, setGpsStatusKey] = useState(null)
  const [gpsLoading, setGpsLoading] = useState(false)

  const districtHospitals = useMemo(() => {
    const filtered = hospitals.filter((h) => h.district === district && h.acceptingEmergency)
    return filtered.length > 0 ? filtered : hospitals.filter((h) => h.acceptingEmergency)
  }, [hospitals, district])

  const [selectedHospitalId, setSelectedHospitalId] = useState(() => districtHospitals[0]?.id || '')
  const [submittedRequest, setSubmittedRequest] = useState(null)

  const triage = useMemo(
    () => evaluateTriage({ categoryId, symptoms, criticalFlags }),
    [categoryId, symptoms, criticalFlags]
  )

  const handleGetGps = () => {
    if (!navigator.geolocation) {
      setGpsStatusKey({ key: 'reportEmergency.gpsUnsupported' })
      return
    }
    setGpsLoading(true)
    setGpsStatusKey({ key: 'reportEmergency.gpsRequesting' })
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        })
        setLocationSource('gps')
        setLocationLabel((prev) => prev || t('common.badges.locationPinned'))
        setGpsStatusKey({ key: 'reportEmergency.gpsCaptured' })
        setGpsLoading(false)
      },
      () => {
        setGpsStatusKey({ key: 'reportEmergency.gpsDenied' })
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 7000 }
    )
  }

  const handleUseSampleGps = () => {
    const hosp = districtHospitals[0]
    if (hosp) {
      setCoords({
        lat: Number((hosp.lat + 0.0082).toFixed(5)),
        lng: Number((hosp.lng - 0.0064).toFixed(5)),
      })
    }
    setLocationSource('gps')
    setGpsStatusKey({
      key: 'reportEmergency.gpsSampleAttached',
      vars: { district: t(`common.districts.${district}`) || district },
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const category = EMERGENCY_CATEGORIES.find((c) => c.id === categoryId)
    const chosenHospital = hospitals.find((h) => h.id === selectedHospitalId) || districtHospitals[0]

    const created = submitEmergencyRequest({
      categoryId,
      categoryLabel: category?.label || 'Emergency',
      symptoms,
      severity: triage.level,
      reasons: triage.reasons,
      location: {
        lat: coords.lat,
        lng: coords.lng,
        label: locationLabel.trim() || `${district}`,
        district,
        source: locationSource,
      },
      hospitalId: chosenHospital?.id,
      hospitalName: chosenHospital?.name,
    })

    setSubmittedRequest(created)
  }

  if (submittedRequest) {
    const sevLabel = t(`triage.levels.${submittedRequest.severity}`) || submittedRequest.severity
    return (
      <div className="max-w-2xl space-y-6">
        <div className="rounded-2xl border border-teal/30 bg-white p-6">
          <div className="flex items-center gap-3 text-teal">
            <CheckCircle2 size={28} />
            <div>
              <p className="font-mono text-xs text-ink/60">{submittedRequest.id}</p>
              <h1 className="font-display text-2xl font-bold text-ink">{t('reportEmergency.sentTitle')}</h1>
            </div>
          </div>
          <p className="mt-3 text-sm text-ink/75">
            {t('reportEmergency.sentBody', { severity: sevLabel })}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/patient')}
              className="rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
            >
              {t('reportEmergency.trackHomeBtn')}
            </button>
            <Link
              to={`/patient/first-aid?topic=${triage.recommendedFirstAidId}`}
              className="rounded-xl border border-ink/20 bg-white px-5 py-2.5 text-sm font-semibold hover:border-teal hover:text-teal"
            >
              {t('reportEmergency.firstAidWaitBtn')}
            </Link>
            <Link
              to="/responder/requests"
              className="rounded-xl border border-teal/30 bg-mist px-5 py-2.5 text-sm font-semibold text-teal-dark hover:bg-teal/15"
            >
              {t('reportEmergency.openResponderBtn')}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const levelLabel = t(`triage.levels.${triage.level}`) || triage.level
  const districtLabel = t(`common.districts.${district}`) || district

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('reportEmergency.title')}</h1>
        <p className="mt-2 max-w-2xl text-ink/70">
          {t('reportEmergency.subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5 rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
          <div>
            <label className="block text-sm font-semibold text-ink">
              {t('reportEmergency.step1')}
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm font-normal"
              >
                {EMERGENCY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(`triageEngine.categories.${c.id}`) || c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">{t('reportEmergency.step2')}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {['notBreathing', 'unconscious', 'heavyBleeding', 'chestPain'].map((flagKey) => (
                <label
                  key={flagKey}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm ${
                    criticalFlags[flagKey] ? 'border-pulse bg-pulse-soft/60 font-medium text-pulse-dark' : 'border-ink/15 bg-paper'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={criticalFlags[flagKey]}
                    onChange={(e) => setCriticalFlags((prev) => ({ ...prev, [flagKey]: e.target.checked }))}
                    className="h-4 w-4 accent-pulse"
                  />
                  <span>{t(`reportEmergency.flags.${flagKey}`)}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="block text-sm font-semibold text-ink">
            {t('reportEmergency.step3')}
            <textarea
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={t('reportEmergency.symptomsPlaceholder')}
              className="mt-1.5 w-full rounded-xl border border-ink/20 px-3 py-2.5 text-sm font-normal"
            />
          </label>

          {/* GPS Location section */}
          <div className="space-y-3 rounded-xl border border-ink/15 bg-paper p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{t('reportEmergency.step4')}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleGetGps}
                  disabled={gpsLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark disabled:opacity-60"
                >
                  <Crosshair size={14} /> {gpsLoading ? t('reportEmergency.locating') : t('reportEmergency.useMyGps')}
                </button>
                <button
                  type="button"
                  onClick={handleUseSampleGps}
                  className="rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold text-ink/80 hover:border-teal hover:text-teal"
                >
                  {t('reportEmergency.attachSampleGps')}
                </button>
              </div>
            </div>

            {gpsStatusKey && (
              <p className="text-xs font-medium text-teal-dark">
                {t(gpsStatusKey.key, gpsStatusKey.vars)}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-ink/80">
                {t('reportEmergency.districtLabel')}
                <select
                  value={district}
                  onChange={(e) => {
                    const nextDist = e.target.value
                    setDistrict(nextDist)
                    const first = hospitals.find((h) => h.district === nextDist && h.acceptingEmergency)
                    if (first) setSelectedHospitalId(first.id)
                  }}
                  className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-2.5 py-2 text-sm text-ink"
                >
                  {KARNATAKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{t(`common.districts.${d}`) || d}</option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium text-ink/80">
                {t('reportEmergency.landmarkLabel')}
                <input
                  type="text"
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-2.5 py-2 text-sm text-ink"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="block font-medium text-ink/75">
                {t('reportEmergency.latitudeLabel')}
                <input
                  type="number"
                  step="0.0001"
                  value={coords.lat}
                  onChange={(e) => {
                    setCoords((c) => ({ ...c, lat: Number(e.target.value) }))
                    setLocationSource('manual')
                  }}
                  className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
                />
              </label>
              <label className="block font-medium text-ink/75">
                {t('reportEmergency.longitudeLabel')}
                <input
                  type="number"
                  step="0.0001"
                  value={coords.lng}
                  onChange={(e) => {
                    setCoords((c) => ({ ...c, lng: Number(e.target.value) }))
                    setLocationSource('manual')
                  }}
                  className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink">
              {t('reportEmergency.step5', { district: districtLabel })}
              <select
                value={selectedHospitalId}
                onChange={(e) => setSelectedHospitalId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm font-normal"
              >
                {districtHospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {t('reportEmergency.hospitalOption', { name: h.name, km: h.distanceKm, beds: h.bedsAvailable })}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-pulse px-6 py-3.5 text-base font-semibold text-white hover:bg-pulse-dark"
          >
            <Send size={18} /> {t('reportEmergency.submitBtn')}
          </button>
        </div>

        {/* Live triage and consent preview */}
        <div className="space-y-5">
          <div className={`rounded-2xl border p-5 ${
            triage.level === 'High'
              ? 'border-pulse/35 bg-pulse-soft'
              : triage.level === 'Moderate'
              ? 'border-amber-ink/25 bg-amber-soft'
              : 'border-teal/25 bg-mist'
          }`} aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink/70">{t('reportEmergency.triageBoxLabel')}</span>
              <SeverityBadge level={triage.level} />
            </div>

            <div className="mt-3 flex items-center gap-2 font-display text-xl font-bold text-ink">
              {triage.level === 'High' ? <AlertTriangle size={20} className="text-pulse" /> : <ShieldCheck size={20} className="text-teal" />}
              {t('reportEmergency.prioritySuffix', { level: levelLabel })}
            </div>

            <p className="mt-2 text-xs font-semibold text-ink/75">{t('reportEmergency.reasonsLabel')}</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink/85">
              {(triage.reasonKeys || []).map((item, idx) => (
                <li key={`${item.key}-${idx}`}>
                  {t(`triageEngine.reasons.${item.key}`, {
                    category: item.categoryId ? t(`triageEngine.categories.${item.categoryId}`) : '',
                  })}
                </li>
              ))}
            </ul>

            {triage.level === 'High' && (
              <a
                href="tel:112"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-pulse py-3 text-sm font-semibold text-white hover:bg-pulse-dark"
              >
                <PhoneCall size={16} /> {t('reportEmergency.call112Now')}
              </a>
            )}

            <Link
              to={`/patient/first-aid?topic=${triage.recommendedFirstAidId}`}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-ink/20 bg-white py-2.5 text-xs font-semibold text-ink hover:border-teal hover:text-teal"
            >
              <BookOpen size={15} /> {t('reportEmergency.openGuideBtn')}
            </Link>

            <p className="mt-3 text-xs leading-relaxed text-ink/70">
              {t(`triageEngine.disclaimers.${triage.disclaimerKey}`) || triage.disclaimer}
            </p>
          </div>

          <div className="rounded-2xl border border-ink/15 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold">{t('reportEmergency.authorisedIncludedTitle')}</h2>
              <Link to="/patient/details" className="text-xs font-semibold text-teal hover:underline">
                {t('reportEmergency.editConsentLink')}
              </Link>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-ink/80">
              <li>{t('reportEmergency.identityPhone')} <strong>{patientConsent.shareIdentity ? t('reportEmergency.sharedValue', { val: patientProfile.name }) : t('reportEmergency.hidden')}</strong></li>
              <li>{t('reportEmergency.bloodConditions')} <strong>{patientConsent.shareMedicalSummary ? t('reportEmergency.sharedValue', { val: patientProfile.bloodGroup }) : t('reportEmergency.hidden')}</strong></li>
              <li>{t('reportEmergency.allergiesMeds')} <strong>{patientConsent.shareAllergiesAndMeds ? t('reportEmergency.shared') : t('reportEmergency.hidden')}</strong></li>
              <li>{t('reportEmergency.emergencyContact')} <strong>{patientConsent.shareEmergencyContact ? t('reportEmergency.shared') : t('reportEmergency.hidden')}</strong></li>
            </ul>
            <p className="mt-3 text-[11px] text-ink/60">
              {t('reportEmergency.simNotice')}
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}
