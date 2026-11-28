import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import TriagePreview from './TriagePreview.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function Hero() {
  const { t } = useTranslation()

  return (
    <section className="relative overflow-hidden">
      {/* ECG trace: Spandhana means pulse */}
      <svg className="pointer-events-none absolute inset-x-0 bottom-6 h-24 w-full text-teal/20" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="ecg-draw" d="M0 55h330l20-8 18 8h40l14-44 22 84 20-62 16 22h120l18-8 18 8h90l14-34 22 66 18-32h120l18-8 18 8h156" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <div>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            {t('hero.title')}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/75">
            {t('hero.subtitle')}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/patient/report" className="flex items-center justify-center gap-2 rounded-xl bg-pulse px-7 py-4 text-lg font-semibold text-white hover:bg-pulse-dark">
              {t('hero.reportEmergency')} <ArrowRight size={20} />
            </Link>
            <Link to="/patient/hospitals" className="flex items-center justify-center rounded-xl border border-ink/25 bg-white px-7 py-4 text-lg font-semibold hover:border-teal hover:text-teal">
              {t('hero.findHospital')}
            </Link>
          </div>

          <p className="mt-5 max-w-xl text-sm text-ink/65">
            {t('hero.disclaimerBefore')}{' '}
            <a href="tel:112" className="font-semibold text-pulse underline">112</a>{' '}
            {t('hero.disclaimerAfter')}
          </p>
        </div>

        <TriagePreview />
      </div>
    </section>
  )
}
