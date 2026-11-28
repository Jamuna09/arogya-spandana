import { useCallback } from 'react'
import { useUiStore } from '../store/useUiStore.js'
import { TRANSLATIONS } from '../translations/index.js'

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj)
}

function interpolate(str, vars) {
  if (typeof str !== 'string' || !vars) return str
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`))
}

export function useTranslation() {
  const language = useUiStore((s) => s.language)
  const setLanguage = useUiStore((s) => s.setLanguage)
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en

  const t = useCallback(
    (key, vars) => {
      const value = resolvePath(dict, key)
      if (value !== undefined) return interpolate(value, vars)
      const fallback = resolvePath(TRANSLATIONS.en, key)
      return fallback !== undefined ? interpolate(fallback, vars) : key
    },
    [dict]
  )

  return { t, language, setLanguage }
}
