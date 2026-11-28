import { useEffect, useState } from 'react'
import { checkApiHealth } from '../lib/api.js'
import { useTranslation } from '../lib/useTranslation.js'

export default function ApiStatusBadge() {
  const { t } = useTranslation()
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    const ctrl = new AbortController()
    checkApiHealth({ signal: ctrl.signal })
      .then((data) => {
        setStatus(data?.status === 'ok' ? 'connected' : 'localDemo')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setStatus('offline')
        }
      })
    return () => ctrl.abort()
  }, [])

  const dotClass =
    status === 'connected'
      ? 'bg-emerald-500'
      : status === 'checking'
      ? 'bg-amber-500'
      : 'bg-ink/35'

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-2.5 py-1 text-xs font-medium text-ink/75"
      title={t('apiStatus.tooltip')}
    >
      <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
      <span>{t(`apiStatus.${status}`)}</span>
    </span>
  )
}
