import { ROLES } from '../lib/roles.js'
import { useTranslation } from '../lib/useTranslation.js'

// Stage 1 placeholder: clearly states what is not built yet instead of faking screens.
export default function RoleHome({ role, page }) {
  const { t } = useTranslation()
  const cfg = ROLES[role]
  const roleLabel = t(`roles.items.${role}.label`) || cfg.label
  const blurb = t(`roles.items.${role}.blurb`) || cfg.blurb

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold">{page || t('roleHome.homeSuffix', { role: roleLabel })}</h1>
      <p className="mt-3 text-ink/70">{blurb}</p>
      <div className="mt-8 rounded-xl border border-dashed border-ink/25 bg-white p-6">
        <p className="font-semibold">{t('roleHome.notBuiltTitle')}</p>
        <p className="mt-1 text-sm text-ink/70">
          {t('roleHome.notBuiltBody', { stage: cfg.stage })}
        </p>
      </div>
    </div>
  )
}
