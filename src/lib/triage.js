// Deterministic rule-based triage: critical signs always run first and cannot be overridden.
export const EMERGENCY_CATEGORIES = [
  { id: 'unconscious', label: 'Unconscious / Not breathing', firstAidId: 'cpr' },
  { id: 'chest-pain', label: 'Chest pain / Breathing trouble', firstAidId: 'chest-pain' },
  { id: 'snakebite', label: 'Snakebite', firstAidId: 'snakebite' },
  { id: 'bleeding', label: 'Heavy bleeding / Deep wound', firstAidId: 'bleeding' },
  { id: 'choking', label: 'Choking', firstAidId: 'choking' },
  { id: 'burns', label: 'Burns / Scalds', firstAidId: 'burns' },
  { id: 'fracture', label: 'Fall / Suspected fracture', firstAidId: 'bleeding' },
  { id: 'fever', label: 'Fever / Persistent illness', firstAidId: 'chest-pain' },
  { id: 'minor', label: 'Minor cut or mild symptoms', firstAidId: 'bleeding' },
]

const HIGH_KEYWORDS = [
  { key: 'kwBreathing', pattern: /\b(not breathing|stopped breathing|no breath|gasping|apnea)\b/i, reason: 'Abnormal or absent breathing reported' },
  { key: 'kwUnconscious', pattern: /\b(unconscious|not responding|unresponsive|fainted|collapsed|coma)\b/i, reason: 'Unconsciousness or unresponsiveness reported' },
  { key: 'kwChestPain', pattern: /\b(chest pain|heart attack|left arm|tightness in chest|crushing pain)\b/i, reason: 'Chest pain with possible heart warning signs' },
  { key: 'kwSnake', pattern: /\b(snake|snakebite|bitten by snake|viper|cobra|krait)\b/i, reason: 'Snakebite reported (urgent antivenom evaluation needed)' },
  { key: 'kwBleeding', pattern: /\b(heavy bleeding|bleeding heavily|won't stop bleeding|spurting|severe blood)\b/i, reason: 'Uncontrolled or heavy bleeding reported' },
  { key: 'kwChoking', pattern: /\b(choking|cannot breathe|airway blocked|turning blue)\b/i, reason: 'Airway obstruction or choking reported' },
  { key: 'kwNeuro', pattern: /\b(seizure|fits|convulsion|slurred speech|face droop)\b/i, reason: 'Neurological red flag reported' },
  { key: 'kwMajorBurn', pattern: /\b(major burn|electrical burn|chemical burn|face burn)\b/i, reason: 'Severe or high-risk burn reported' },
]

const MODERATE_KEYWORDS = [
  { key: 'kwFever', pattern: /\b(fever|high temperature|chills|vomiting|dehydrat)\b/i, reason: 'Persistent fever or systemic symptoms' },
  { key: 'kwFracture', pattern: /\b(fracture|broken bone|sprain|cannot walk|head bump)\b/i, reason: 'Musculoskeletal injury requiring clinical review' },
  { key: 'kwBurn', pattern: /\b(burn|blister|scald)\b/i, reason: 'Burn injury needing wound assessment' },
  { key: 'kwPersistent', pattern: /\b(dizzy|weakness|pain since|two days|several hours)\b/i, reason: 'Symptoms persisting or causing moderate distress' },
]

export function evaluateTriage({ categoryId, symptoms = '', criticalFlags = {} }) {
  const reasons = []
  const reasonKeys = []
  const cat = EMERGENCY_CATEGORIES.find((c) => c.id === categoryId)
  const firstAidId = cat?.firstAidId || 'cpr'

  const pushReason = (text, key, category = null) => {
    if (!reasons.includes(text)) {
      reasons.push(text)
      reasonKeys.push({ key, categoryId: category })
    }
  }

  // Fixed critical red-flag checks run first
  if (criticalFlags.notBreathing) pushReason('Person is not breathing or breathing abnormally', 'flagNotBreathing')
  if (criticalFlags.unconscious) pushReason('Person is unconscious or not responding', 'flagUnconscious')
  if (criticalFlags.heavyBleeding) pushReason('Severe or uncontrolled bleeding reported', 'flagBleeding')
  if (criticalFlags.chestPain) pushReason('Chest pain or pressure reported', 'flagChestPain')

  if (['unconscious', 'chest-pain', 'snakebite', 'bleeding', 'choking'].includes(categoryId)) {
    pushReason(`Category selected: ${cat?.label}`, 'categorySelected', categoryId)
  }

  for (const rule of HIGH_KEYWORDS) {
    if (rule.pattern.test(symptoms)) {
      pushReason(rule.reason, rule.key)
    }
  }

  if (reasons.length > 0) {
    return {
      level: 'High',
      reasons,
      reasonKeys,
      recommendedFirstAidId: firstAidId,
      disclaimerKey: 'high',
      disclaimer: 'Fixed red-flag rules matched. Call 112 immediately if life-threatening signs are present.',
    }
  }

  // Moderate checks
  const modReasons = []
  const modKeys = []
  if (['burns', 'fracture', 'fever'].includes(categoryId)) {
    modReasons.push(`Category selected: ${cat?.label}`)
    modKeys.push({ key: 'categorySelected', categoryId })
  }
  for (const rule of MODERATE_KEYWORDS) {
    if (rule.pattern.test(symptoms) && !modReasons.includes(rule.reason)) {
      modReasons.push(rule.reason)
      modKeys.push({ key: rule.key })
    }
  }

  if (modReasons.length > 0) {
    return {
      level: 'Moderate',
      reasons: ['No critical red flags found', ...modReasons],
      reasonKeys: [{ key: 'noRedFlags' }, ...modKeys],
      recommendedFirstAidId: firstAidId,
      disclaimerKey: 'moderate',
      disclaimer: 'Guidance only, not a diagnosis. Seek medical care promptly if symptoms worsen.',
    }
  }

  return {
    level: 'Low',
    reasons: ['No critical red flags found', 'Mild or localised symptoms described'],
    reasonKeys: [{ key: 'noRedFlags' }, { key: 'mildSymptoms' }],
    recommendedFirstAidId: firstAidId,
    disclaimerKey: 'low',
    disclaimer: 'Guidance only, not a diagnosis. Monitor closely and call 112 if new warning signs appear.',
  }
}
