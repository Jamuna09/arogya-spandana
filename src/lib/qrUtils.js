import QRCode from 'qrcode'
import jsQR from 'jsqr'

const QR_TOKEN_REGEX = /AS-QR-[A-Z0-9]{4,16}/i

export function buildQrScanUrl(qrId) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'
  return `${origin}/scan-qr/${encodeURIComponent(qrId)}`
}

export function extractQrToken(rawText) {
  if (!rawText || typeof rawText !== 'string') return null
  const trimmed = rawText.trim()
  const match = trimmed.match(QR_TOKEN_REGEX)
  if (match) return match[0].toUpperCase()
  return null
}

export async function generateQrDataUrl(text) {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 360,
    color: {
      dark: '#10262E',
      light: '#FFFFFF',
    },
  })
}

export async function decodeQrFromImageFile(file) {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Could not read the selected image file.'))
      image.src = objectUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth || img.width
    canvas.height = img.naturalHeight || img.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth',
    })
    return code ? code.data : null
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || 'Not specified').split(/\s+/)
  let line = ''
  let lineCount = 0
  let curY = y

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i]
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY)
      lineCount += 1
      if (lineCount >= maxLines) return curY + lineHeight
      line = words[i]
      curY += lineHeight
    } else {
      line = testLine
    }
  }
  if (line) {
    ctx.fillText(line, x, curY)
    curY += lineHeight
  }
  return curY
}

export async function downloadMedicalCardPng(profile, qrDataUrl) {
  const width = 1040
  const height = 620
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  // Background card
  ctx.fillStyle = '#FAFCFB'
  ctx.fillRect(0, 0, width, height)

  // Header bar
  ctx.fillStyle = '#0F766E'
  ctx.fillRect(0, 0, width, 110)

  // Pulse mark
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.roundRect(36, 28, 52, 52, 12)
  ctx.fill()
  ctx.strokeStyle = '#0F766E'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(43, 56)
  ctx.lineTo(52, 56)
  ctx.lineTo(57, 43)
  ctx.lineTo(64, 68)
  ctx.lineTo(69, 56)
  ctx.lineTo(81, 56)
  ctx.stroke()

  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 30px system-ui, sans-serif'
  ctx.fillText('Arogya Spandhana', 106, 54)
  ctx.font = '600 18px system-ui, sans-serif'
  ctx.fillStyle = '#EAF2F1'
  ctx.fillText('EMERGENCY MEDICAL ID', 106, 84)

  // Right badge in header
  ctx.fillStyle = '#D92D43'
  ctx.beginPath()
  ctx.roundRect(width - 260, 32, 224, 44, 10)
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 17px system-ui, sans-serif'
  ctx.fillText(profile.qr_id, width - 240, 60)

  // Left medical details column
  ctx.fillStyle = '#10262E'
  ctx.font = 'bold 34px system-ui, sans-serif'
  ctx.fillText(profile.full_name, 40, 170)

  ctx.fillStyle = '#4B636B'
  ctx.font = '500 18px system-ui, sans-serif'
  ctx.fillText(`Age / DOB: ${profile.age_or_dob}  •  Patient ID: ${profile.public_patient_id}  •  Self-reported`, 40, 202)

  // Blood group pill
  ctx.fillStyle = '#FDECEE'
  ctx.beginPath()
  ctx.roundRect(40, 224, 210, 56, 12)
  ctx.fill()
  ctx.fillStyle = '#B01E33'
  ctx.font = 'bold 14px system-ui, sans-serif'
  ctx.fillText('BLOOD GROUP', 58, 246)
  ctx.font = 'bold 26px system-ui, sans-serif'
  ctx.fillText(profile.blood_group, 58, 272)

  // Emergency details
  let y = 314
  const drawField = (label, value, accent = '#10262E') => {
    ctx.fillStyle = '#4B636B'
    ctx.font = 'bold 14px system-ui, sans-serif'
    ctx.fillText(label, 40, y)
    ctx.fillStyle = accent
    ctx.font = '600 20px system-ui, sans-serif'
    y = wrapCanvasText(ctx, value, 40, y + 26, 580, 25, 2) + 12
  }

  drawField('ALLERGIES', profile.allergies, '#B01E33')
  drawField('MEDICAL CONDITIONS', profile.medical_conditions)
  drawField(
    `EMERGENCY CONTACT (${profile.emergency_relationship})`,
    `${profile.emergency_contact_name} — ${profile.emergency_contact_phone}`,
    '#0B5A54'
  )

  // Right QR panel
  ctx.fillStyle = '#FFFFFF'
  ctx.strokeStyle = '#CBD8D6'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(width - 360, 140, 320, 400, 18)
  ctx.fill()
  ctx.stroke()

  const qrImg = await new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = qrDataUrl
  })
  ctx.drawImage(qrImg, width - 335, 165, 270, 270)

  ctx.fillStyle = '#10262E'
  ctx.font = 'bold 18px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('Scan in case of', width - 200, 466)
  ctx.fillText('medical emergency.', width - 200, 490)
  ctx.fillStyle = '#0F766E'
  ctx.font = '600 14px monospace'
  ctx.fillText(profile.qr_id, width - 200, 520)
  ctx.textAlign = 'left'

  // Footer warning
  ctx.fillStyle = '#EAF2F1'
  ctx.fillRect(0, height - 48, width, 48)
  ctx.fillStyle = '#10262E'
  ctx.font = '500 15px system-ui, sans-serif'
  ctx.fillText('Guidance only — self-reported emergency information must be clinically verified when required. Call 112 in emergencies.', 40, height - 18)

  const link = document.createElement('a')
  link.download = `arogya-spandhana-${profile.qr_id}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
