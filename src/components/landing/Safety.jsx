import { PhoneCall } from 'lucide-react'
import { useTranslation } from '../../lib/useTranslation.js'

export default function Safety() {
  const { t } = useTranslation()
  const points = t('safety.points')

  return (
    <section id="safety" className="bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{t('safety.heading')}</h2>
          <a href="tel:112" className="mt-8 inline-flex items-center gap-3 rounded-xl bg-pulse px-6 py-4 text-lg font-semibold hover:bg-pulse-dark">
            <PhoneCall size={20} /> {t('safety.call112Prompt')}
          </a>
        </div>
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {points.map((p, idx) => (
            <div key={idx} className="border-t border-white/20 pt-4">
              <dt className="font-display text-lg font-bold">{p.title}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-white/75">{p.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
