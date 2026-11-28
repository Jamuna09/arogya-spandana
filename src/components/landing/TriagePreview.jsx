import { useState } from 'react'
import { PhoneCall, ShieldCheck, AlertTriangle } from 'lucide-react'
import { useTranslation } from '../../lib/useTranslation.js'

const STYLE = {
  High: 'bg-pulse-soft text-pulse-dark border-pulse/30',
  Moderate: 'bg-amber-soft text-amber-ink border-amber-ink/20',
  Low: 'bg-mist text-teal-dark border-teal/20',
}

export default function TriagePreview() {
  const { t } = useTranslation()
  const [i, setI] = useState(0)
  const scenarios = t('triage.scenarios')
  const s = scenarios[i] || scenarios[0]
  const high = s.level === 'High'
  const levelLabel = t(`triage.levels.${s.level}`)

  return (
    <div className="rounded-2xl border border-ink/15 bg-white p-5 shadow-[0_8px_30px_-12px_rgba(16,38,46,0.25)] sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold">{t('triage.heading')}</h2>
        <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-teal-dark">{t('triage.illustration')}</span>
      </div>

      <p className="mt-4 text-sm text-ink/70">{t('triage.choosePrompt')}</p>
      <div className="mt-2 flex flex-col gap-2" role="radiogroup" aria-label={t('triage.ariaReports')}>
        {scenarios.map((sc, idx) => (
          <button
            key={idx}
            role="radio"
            aria-checked={idx === i}
            onClick={() => setI(idx)}
            className={`rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
              idx === i ? 'border-teal bg-mist font-medium' : 'border-ink/15 hover:border-teal/50'
            }`}
          >
            “{sc.text}”
          </button>
        ))}
      </div>

      <div className={`mt-5 rounded-xl border p-4 ${STYLE[s.level]}`} aria-live="polite">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          {high ? <AlertTriangle size={20} /> : <ShieldCheck size={20} />}
          {levelLabel} {t('triage.severitySuffix')}
        </div>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {s.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
        {high && (
          <a href="tel:112" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-pulse py-3 text-base font-semibold text-white hover:bg-pulse-dark">
            <PhoneCall size={18} /> {t('triage.call112Now')}
          </a>
        )}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink/60">
        {t('triage.footnote')}
      </p>
    </div>
  )
}
