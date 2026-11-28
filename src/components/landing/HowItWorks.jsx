import { useTranslation } from '../../lib/useTranslation.js'

export default function HowItWorks() {
  const { t } = useTranslation()
  const steps = t('how.steps')

  return (
    <section id="how" className="bg-mist">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">{t('how.heading')}</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <li key={i} className="rounded-xl bg-white p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal text-sm font-semibold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold leading-snug">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
