import { useMemo, useState } from 'react'
import { MapPin, Phone, ExternalLink, Search, Building2 } from 'lucide-react'
import { useEmergencyStore } from '../../store/useEmergencyStore.js'
import { KARNATAKA_DISTRICTS } from '../../lib/sampleData.js'
import { useTranslation } from '../../lib/useTranslation.js'

export default function Hospitals() {
  const { t } = useTranslation()
  const { hospitals, patientProfile } = useEmergencyStore()
  const [district, setDistrict] = useState(patientProfile.district || 'All')
  const [specialty, setSpecialty] = useState('All')
  const [query, setQuery] = useState('')

  const allSpecialties = useMemo(() => {
    const set = new Set()
    hospitals.forEach((h) => h.specialties.forEach((sp) => set.add(sp)))
    return ['All', ...Array.from(set)]
  }, [hospitals])

  const filtered = useMemo(() => {
    return hospitals
      .filter((h) => (district === 'All' ? true : h.district === district))
      .filter((h) => (specialty === 'All' ? true : h.specialties.includes(specialty)))
      .filter((h) => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return h.name.toLowerCase().includes(q) || h.address.toLowerCase().includes(q)
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
  }, [hospitals, district, specialty, query])

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('hospitals.title')}</h1>
        <p className="mt-2 max-w-2xl text-ink/70">
          {t('hospitals.subtitle')}
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-ink/15 bg-white p-4 sm:grid-cols-3">
        <label className="relative block text-xs font-medium text-ink/70">
          {t('hospitals.searchLabel')}
          <div className="relative mt-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-2.5 text-ink/45" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('hospitals.searchPlaceholder')}
              className="w-full rounded-lg border border-ink/20 py-2 pl-8 pr-3 text-sm text-ink"
            />
          </div>
        </label>

        <label className="block text-xs font-medium text-ink/70">
          {t('hospitals.districtLabel')}
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="All">{t('hospitals.allDistricts')}</option>
            {KARNATAKA_DISTRICTS.map((d) => (
              <option key={d} value={d}>{t(`common.districts.${d}`) || d}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-ink/70">
          {t('hospitals.specialtyLabel')}
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink"
          >
            {allSpecialties.map((sp) => (
              <option key={sp} value={sp}>
                {sp === 'All' ? t('hospitals.allSpecialties') : (t(`common.specialties.${sp}`) || sp)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((h) => (
          <article key={h.id} className="flex flex-col justify-between rounded-2xl border border-ink/15 bg-white p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Building2 size={18} className="shrink-0 text-teal" />
                  <span className="rounded bg-mist px-2 py-0.5 text-xs font-semibold text-teal-dark">
                    {t(`common.hospitalTypes.${h.type}`) || h.type}
                  </span>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  h.acceptingEmergency ? 'bg-emerald-50 text-emerald-800' : 'bg-pulse-soft text-pulse-dark'
                }`}>
                  {h.acceptingEmergency
                    ? t('hospitals.bedsAvailable', { count: h.bedsAvailable })
                    : t('hospitals.emergencyFull')}
                </span>
              </div>

              <h2 className="mt-3 font-display text-lg font-bold text-ink">{h.name}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/70">
                <MapPin size={13} className="shrink-0 text-teal" />
                {h.address} · <strong className="text-ink">{h.distanceKm} km</strong>
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {h.specialties.map((sp) => (
                  <span key={sp} className="rounded-lg border border-ink/10 bg-paper px-2 py-0.5 text-xs text-ink/80">
                    {t(`common.specialties.${sp}`) || sp}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-ink/10 pt-3">
              <a
                href={`tel:${h.phone}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ink/20 px-3 py-1.5 text-xs font-semibold text-ink hover:border-teal hover:text-teal"
              >
                <Phone size={13} /> {h.phone}
              </a>
              <a
                href={`https://www.google.com/maps?q=${h.lat},${h.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark"
              >
                {t('hospitals.directionsBtn')} <ExternalLink size={13} />
              </a>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-ink/25 bg-white p-8 text-center text-sm text-ink/70">
            {t('hospitals.emptyMessage')}
          </div>
        )}
      </div>
    </div>
  )
}
