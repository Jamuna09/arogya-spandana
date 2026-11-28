import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import jsQR from 'jsqr'
import {
  Camera,
  CameraOff,
  Upload,
  Search,
  AlertTriangle,
  QrCode,
  UserX,
  ArrowLeft,
} from 'lucide-react'
import { useQrStore } from '../../store/useQrStore.js'
import { decodeQrFromImageFile } from '../../lib/qrUtils.js'
import EmergencyAccessView from '../../components/qr/EmergencyAccessView.jsx'
import UnknownPatientWorkflow from '../../components/qr/UnknownPatientWorkflow.jsx'
import LanguageSwitcher from '../../components/LanguageSwitcher.jsx'
import { useTranslation } from '../../lib/useTranslation.js'

export default function ScanEmergencyQr({ actorRole = 'responder', embedded = false }) {
  const { t } = useTranslation()
  const { qrId: routeQrId } = useParams()
  const navigate = useNavigate()
  const { scanQrCode, myProfile } = useQrStore()

  const [mode, setMode] = useState('scan') // 'scan' | 'result' | 'unknown'
  const [manualInput, setManualInput] = useState(routeQrId || '')
  const [scanResult, setScanResult] = useState(null)
  const [scanError, setScanError] = useState(null)
  const [loading, setLoading] = useState(false)

  // Camera scanner state
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraMessageKey, setCameraMessageKey] = useState('')

  const stopCamera = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop())
      streamRef.current = null
    }
    setCameraActive(false)
  }

  useEffect(() => () => stopCamera(), [])

  const performLookup = async (rawValue) => {
    stopCamera()
    setLoading(true)
    setScanError(null)
    try {
      const res = await scanQrCode(rawValue, actorRole)
      if (res.ok) {
        setScanResult(res)
        setMode('result')
      } else {
        setScanError(res)
        setScanResult(null)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (routeQrId) {
      setManualInput(routeQrId)
      performLookup(routeQrId)
    }
  }, [routeQrId])

  const startCamera = async () => {
    setCameraMessageKey('')
    setScanError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMessageKey('scanQr.cameraUnsupported')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      setCameraActive(true)
      setCameraMessageKey('scanQr.cameraInstruction')

      requestAnimationFrame(() => {
        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        video.setAttribute('playsinline', 'true')
        video.play().catch(() => {})

        const tick = () => {
          if (!streamRef.current || !videoRef.current || !canvasRef.current) return
          if (video.readyState === video.HAVE_ENOUGH_DATA) {
            const canvas = canvasRef.current
            canvas.width = video.videoWidth
            canvas.height = video.videoHeight
            const ctx = canvas.getContext('2d', { willReadFrequently: true })
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
            const code = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: 'dontInvert',
            })
            if (code?.data) {
              performLookup(code.data)
              return
            }
          }
          rafRef.current = requestAnimationFrame(tick)
        }
        rafRef.current = requestAnimationFrame(tick)
      })
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraMessageKey('scanQr.cameraDenied')
      } else if (err.name === 'NotFoundError') {
        setCameraMessageKey('scanQr.cameraNotFound')
      } else {
        setCameraMessageKey('scanQr.cameraFailed')
      }
      stopCamera()
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setScanError(null)
    setLoading(true)
    try {
      const decoded = await decodeQrFromImageFile(file)
      if (!decoded) {
        setScanError({ errorKind: 'invalid_image' })
        return
      }
      await performLookup(decoded)
    } catch {
      setScanError({ errorKind: 'decode_failed' })
    } finally {
      setLoading(false)
      e.target.value = ''
    }
  }

  const handleManualSubmit = (e) => {
    e.preventDefault()
    if (!manualInput.trim()) return
    performLookup(manualInput)
  }

  const getLocalizedErrorMessage = (err) => {
    if (!err) return ''
    if (err.errorKind === 'deactivated') return t('scanQr.deactivatedMsg')
    if (err.errorKind === 'not_found') return t('scanQr.notFoundMsg', { token: err.token || '' })
    if (err.errorKind === 'invalid_image') return t('scanQr.noQrInImage')
    if (err.errorKind === 'decode_failed') return t('scanQr.decodeFailed')
    return t('scanQr.invalidFormatMsg')
  }

  const wrapperClass = embedded ? 'max-w-5xl space-y-6' : 'mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6'

  return (
    <div className={wrapperClass}>
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/70 hover:text-teal">
            <ArrowLeft size={16} /> {t('scanQr.backHome')}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher compact />
            <Link to="/patient/qr-id" className="rounded-lg border border-ink/20 px-3 py-1.5 text-xs font-semibold hover:border-teal hover:text-teal">
              {t('scanQr.myQrId')}
            </Link>
            <Link to="/responder" className="rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark">
              {t('scanQr.responderDashboard')}
            </Link>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('scanQr.title')}</h1>
          <p className="mt-2 max-w-2xl text-ink/70">{t('scanQr.subtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('scan')
              setScanError(null)
              if (routeQrId) navigate(embedded ? '/responder/scan-qr' : '/scan-qr')
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
              mode === 'scan' ? 'bg-teal text-white' : 'border border-ink/20 bg-white text-ink'
            }`}
          >
            <QrCode size={15} /> {t('scanQr.tabScanner')}
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera()
              setMode('unknown')
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
              mode === 'unknown' ? 'bg-pulse text-white' : 'border border-pulse/35 bg-pulse-soft text-pulse-dark'
            }`}
          >
            <UserX size={15} /> {t('scanQr.tabUnknown')}
          </button>
        </div>
      </div>

      {mode === 'result' && scanResult?.ok && (
        <EmergencyAccessView
          data={scanResult.data}
          source={scanResult.source}
          onRescan={() => {
            setMode('scan')
            setScanResult(null)
          }}
        />
      )}

      {mode === 'unknown' && (
        <UnknownPatientWorkflow initialReason={getLocalizedErrorMessage(scanError)} />
      )}

      {mode === 'scan' && (
        <div className="space-y-5">
          {scanError && (
            <div className="rounded-2xl border border-pulse/35 bg-pulse-soft p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle size={22} className="mt-0.5 shrink-0 text-pulse-dark" />
                <div className="space-y-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-pulse-dark">
                      {scanError.errorKind === 'deactivated'
                        ? t('scanQr.errDeactivated')
                        : scanError.errorKind === 'not_found'
                        ? t('scanQr.errUnavailable')
                        : t('scanQr.errInvalid')}
                    </h2>
                    <p className="mt-1 text-sm text-pulse-dark">{getLocalizedErrorMessage(scanError)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('unknown')}
                    className="inline-flex items-center gap-2 rounded-xl bg-pulse px-4 py-2 text-sm font-semibold text-white hover:bg-pulse-dark"
                  >
                    <UserX size={16} /> {t('scanQr.proceedUnknown')}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Live Camera Scanner */}
            <section className="space-y-4 rounded-2xl border border-ink/15 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">{t('scanQr.cameraHeading')}</h2>
                {cameraActive ? (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-pulse/30 bg-pulse-soft px-3 py-1.5 text-xs font-semibold text-pulse-dark"
                  >
                    <CameraOff size={14} /> {t('scanQr.stopCamera')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-dark"
                  >
                    <Camera size={14} /> {t('scanQr.startCamera')}
                  </button>
                )}
              </div>

              {cameraActive ? (
                <div className="overflow-hidden rounded-xl border border-teal/30 bg-ink">
                  <video ref={videoRef} className="h-64 w-full object-cover" muted />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              ) : (
                <div className="flex h-52 flex-col items-center justify-center rounded-xl border border-dashed border-ink/25 bg-paper p-4 text-center text-xs text-ink/65">
                  <Camera size={30} className="mb-2 text-teal" />
                  <p>{t('scanQr.cameraPlaceholder')}</p>
                </div>
              )}

              {cameraMessageKey && <p className="text-xs font-medium text-teal-dark">{t(cameraMessageKey)}</p>}
            </section>

            {/* Upload Image + Manual ID */}
            <div className="space-y-5">
              <section className="space-y-3 rounded-2xl border border-ink/15 bg-white p-5">
                <h2 className="font-display text-lg font-bold">{t('scanQr.uploadHeading')}</h2>
                <p className="text-xs text-ink/70">{t('scanQr.uploadDesc')}</p>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-teal/35 bg-mist/40 px-4 py-5 text-sm font-semibold text-teal-dark hover:bg-mist">
                  <Upload size={18} />
                  <span>{loading ? t('scanQr.decoding') : t('scanQr.uploadBtn')}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
                </label>
              </section>

              <section className="space-y-3 rounded-2xl border border-ink/15 bg-white p-5">
                <h2 className="font-display text-lg font-bold">{t('scanQr.lookupHeading')}</h2>
                <form onSubmit={handleManualSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search size={15} className="pointer-events-none absolute left-3 top-2.5 text-ink/45" />
                    <input
                      type="text"
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      placeholder={t('scanQr.lookupPlaceholder')}
                      className="w-full rounded-xl border border-ink/20 py-2 pl-9 pr-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark"
                  >
                    {t('scanQr.lookupBtn')}
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => performLookup('AS-QR-DEMO9472')}
                    className="rounded-lg border border-teal/30 bg-mist px-3 py-1.5 text-xs font-semibold text-teal-dark hover:bg-teal/15"
                  >
                    {t('scanQr.trySampleBtn')}
                  </button>
                  {myProfile?.qr_id && (
                    <button
                      type="button"
                      onClick={() => performLookup(myProfile.qr_id)}
                      className="rounded-lg border border-ink/20 bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-teal hover:text-teal"
                    >
                      {t('scanQr.scanSavedBtn', { qrId: myProfile.qr_id })}
                    </button>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
