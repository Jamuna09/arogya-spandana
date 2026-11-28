import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  createUnknownPatientApi,
  fetchQrAuditLogsApi,
  fetchQrProfileByPatientApi,
  regenerateQrIdApi,
  scanQrProfileApi,
  setQrStatusApi,
  upsertQrProfileApi,
} from '../lib/api.js'
import { extractQrToken } from '../lib/qrUtils.js'

const TOKEN_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function localToken(prefix, len = 8) {
  let out = ''
  for (let i = 0; i < len; i += 1) {
    out += TOKEN_CHARS[Math.floor(Math.random() * TOKEN_CHARS.length)]
  }
  return `${prefix}-${out}`
}

const DEMO_PROFILE = {
  public_patient_id: 'PAT-DEMO9472',
  qr_id: 'AS-QR-DEMO9472',
  is_active: true,
  verification_status: 'Self-reported',
  full_name: 'Raghavendra Rao (Sample)',
  age_or_dob: '48',
  gender: 'Male',
  mobile_number: '+91 98451 77810',
  address: 'Saraswathipuram, Mysuru',
  blood_group: 'B+',
  allergies: 'Penicillin, Sulfa drugs',
  medical_conditions: 'Asthma, Mild Hypertension',
  current_medications: 'Salbutamol inhaler, Amlodipine 5mg',
  previous_surgeries: 'Appendectomy (2016)',
  medical_notes: 'Sample demo emergency profile. Carries rescue inhaler in left pocket.',
  emergency_contact_name: 'Meenakshi Rao',
  emergency_relationship: 'Spouse',
  emergency_contact_phone: '+91 98451 77811',
  secondary_emergency_phone: '+91 98451 77812',
  consent: {
    share_address: false,
    share_surgeries: true,
    share_notes: true,
    share_secondary_contact: true,
  },
  created_at: '2026-11-28T04:00:00Z',
  updated_at: '2026-11-28T04:00:00Z',
}

function buildScanPayload(profile) {
  const c = profile.consent || {}
  return {
    qr_id: profile.qr_id,
    public_patient_id: profile.public_patient_id,
    is_active: profile.is_active,
    verification_status: profile.verification_status || 'Self-reported',
    warning_banner:
      'Emergency information is provided for assistance. Blood group and medical information may be self-reported and must be clinically verified when required.',
    full_name: profile.full_name,
    age_or_dob: profile.age_or_dob,
    gender: profile.gender || '',
    mobile_number: profile.mobile_number,
    address: c.share_address ? profile.address || null : null,
    blood_group: profile.blood_group,
    allergies: profile.allergies,
    medical_conditions: profile.medical_conditions,
    current_medications: profile.current_medications,
    previous_surgeries: c.share_surgeries ? profile.previous_surgeries || null : null,
    medical_notes: c.share_notes ? profile.medical_notes || null : null,
    emergency_contact_name: profile.emergency_contact_name,
    emergency_relationship: profile.emergency_relationship,
    emergency_contact_phone: profile.emergency_contact_phone,
    secondary_emergency_phone: c.share_secondary_contact ? profile.secondary_emergency_phone || null : null,
    consent: c,
    updated_at: profile.updated_at,
  }
}

export const useQrStore = create(
  persist(
    (set, get) => ({
      myProfile: null,
      localProfiles: {
        [DEMO_PROFILE.qr_id]: DEMO_PROFILE,
      },
      auditLogs: [],
      unknownPatients: [],
      lastScanned: null,
      storageSource: 'backend',

      saveMyProfile: async (payload) => {
        const current = get().myProfile
        const requestBody = {
          ...payload,
          public_patient_id: current?.public_patient_id || payload.public_patient_id || null,
        }

        try {
          const saved = await upsertQrProfileApi(requestBody)
          set((s) => ({
            myProfile: saved,
            localProfiles: { ...s.localProfiles, [saved.qr_id]: saved },
            storageSource: 'backend',
          }))
          get().refreshAuditLogs(saved.qr_id)
          return { profile: saved, source: 'backend' }
        } catch (err) {
          // If validation error from FastAPI (422), rethrow so form shows exact backend message
          if (err.status === 422 || err.status === 400) {
            throw err
          }
          // Offline / backend-unavailable fallback
          const now = new Date().toISOString()
          const existing = current
          const publicPatientId = existing?.public_patient_id || localToken('PAT')
          const qrId = existing?.qr_id || localToken('AS-QR')
          const saved = {
            ...requestBody,
            public_patient_id: publicPatientId,
            qr_id: qrId,
            is_active: existing ? existing.is_active : true,
            verification_status: 'Self-reported',
            created_at: existing?.created_at || now,
            updated_at: now,
          }
          const logEntry = {
            id: Date.now(),
            qr_id: qrId,
            action: existing ? 'PROFILE_UPDATED' : 'QR_CREATED',
            actor_role: 'patient',
            detail: existing
              ? 'Updated local emergency medical profile; existing QR ID retained.'
              : 'Created local emergency medical profile and generated unique QR ID.',
            created_at: now,
          }
          set((s) => ({
            myProfile: saved,
            localProfiles: { ...s.localProfiles, [qrId]: saved },
            auditLogs: [logEntry, ...s.auditLogs],
            storageSource: 'local',
          }))
          return { profile: saved, source: 'local' }
        }
      },

      syncMyProfileFromBackend: async () => {
        const current = get().myProfile
        if (!current?.public_patient_id) return null
        try {
          const fresh = await fetchQrProfileByPatientApi(current.public_patient_id)
          set((s) => ({
            myProfile: fresh,
            localProfiles: { ...s.localProfiles, [fresh.qr_id]: fresh },
            storageSource: 'backend',
          }))
          return fresh
        } catch {
          return current
        }
      },

      refreshAuditLogs: async (qrId) => {
        if (!qrId) return
        try {
          const logs = await fetchQrAuditLogsApi(qrId)
          set({ auditLogs: logs })
        } catch {
          // Keep existing local logs if backend is offline
        }
      },

      regenerateMyQrId: async () => {
        const current = get().myProfile
        if (!current?.qr_id) return null
        const oldQrId = current.qr_id
        try {
          const updated = await regenerateQrIdApi(oldQrId)
          set((s) => {
            const copy = { ...s.localProfiles }
            delete copy[oldQrId]
            copy[updated.qr_id] = updated
            return { myProfile: updated, localProfiles: copy, storageSource: 'backend' }
          })
          get().refreshAuditLogs(updated.qr_id)
          return updated
        } catch {
          const newQrId = localToken('AS-QR')
          const now = new Date().toISOString()
          const updated = { ...current, qr_id: newQrId, is_active: true, updated_at: now }
          const logEntry = {
            id: Date.now(),
            qr_id: newQrId,
            action: 'QR_REGENERATED',
            actor_role: 'patient',
            detail: `Previous QR ID (${oldQrId}) invalidated locally and replaced with ${newQrId}.`,
            created_at: now,
          }
          set((s) => {
            const copy = { ...s.localProfiles }
            delete copy[oldQrId]
            copy[newQrId] = updated
            return {
              myProfile: updated,
              localProfiles: copy,
              auditLogs: [logEntry, ...s.auditLogs],
              storageSource: 'local',
            }
          })
          return updated
        }
      },

      toggleMyQrActive: async (nextActive) => {
        const current = get().myProfile
        if (!current?.qr_id) return null
        try {
          const updated = await setQrStatusApi(current.qr_id, nextActive)
          set((s) => ({
            myProfile: updated,
            localProfiles: { ...s.localProfiles, [updated.qr_id]: updated },
            storageSource: 'backend',
          }))
          get().refreshAuditLogs(updated.qr_id)
          return updated
        } catch {
          const now = new Date().toISOString()
          const updated = { ...current, is_active: nextActive, updated_at: now }
          const logEntry = {
            id: Date.now(),
            qr_id: current.qr_id,
            action: nextActive ? 'QR_ACTIVATED' : 'QR_DEACTIVATED',
            actor_role: 'patient',
            detail: `QR ID marked ${nextActive ? 'active' : 'inactive'} locally.`,
            created_at: now,
          }
          set((s) => ({
            myProfile: updated,
            localProfiles: { ...s.localProfiles, [updated.qr_id]: updated },
            auditLogs: [logEntry, ...s.auditLogs],
            storageSource: 'local',
          }))
          return updated
        }
      },

      scanQrCode: async (rawInput, actorRole = 'responder') => {
        const token = extractQrToken(rawInput)
        if (!token) {
          return {
            ok: false,
            errorKind: 'invalid',
            message: 'Invalid QR code format. Expected an Arogya Spandhana Emergency Medical QR ID (AS-QR-...).',
          }
        }

        try {
          const scanned = await scanQrProfileApi(token, actorRole)
          set({ lastScanned: scanned, storageSource: 'backend' })
          return { ok: true, data: scanned, source: 'backend' }
        } catch (err) {
          if (err.status === 404) {
            return {
              ok: false,
              errorKind: 'not_found',
              token,
              message: `No active Emergency Medical Profile found for ${token}.`,
            }
          }
          if (err.status === 410) {
            return {
              ok: false,
              errorKind: 'deactivated',
              token,
              message: err.detail || 'This Emergency Medical QR ID has been deactivated by the patient.',
            }
          }

          // Backend offline fallback: look up in localProfiles
          const localMatch = get().localProfiles[token]
          if (!localMatch) {
            return {
              ok: false,
              errorKind: 'not_found',
              token,
              message: `No registered Emergency Medical Profile found for ${token}.`,
            }
          }
          if (!localMatch.is_active) {
            return {
              ok: false,
              errorKind: 'deactivated',
              token,
              message: 'This Emergency Medical QR ID has been deactivated by the patient.',
            }
          }
          const scanned = buildScanPayload(localMatch)
          const logEntry = {
            id: Date.now(),
            qr_id: token,
            action: 'EMERGENCY_SCAN',
            actor_role: actorRole,
            detail: `Emergency profile accessed via local QR scan (${actorRole}).`,
            created_at: new Date().toISOString(),
          }
          set((s) => ({
            lastScanned: scanned,
            auditLogs: [logEntry, ...s.auditLogs],
            storageSource: 'local',
          }))
          return { ok: true, data: scanned, source: 'local' }
        }
      },

      createUnknownPatientRecord: async (payload) => {
        try {
          const rec = await createUnknownPatientApi(payload)
          set((s) => ({
            unknownPatients: [rec, ...s.unknownPatients],
            storageSource: 'backend',
          }))
          return { record: rec, source: 'backend' }
        } catch (err) {
          if (err.status === 422 || err.status === 400) throw err
          const rec = {
            ...payload,
            temp_patient_id: localToken('UNK', 6),
            blood_group: 'Unknown',
            allergies: 'Unknown',
            medical_history: 'Unknown',
            emergency_contact: 'Unavailable',
            created_at: new Date().toISOString(),
          }
          set((s) => ({
            unknownPatients: [rec, ...s.unknownPatients],
            storageSource: 'local',
          }))
          return { record: rec, source: 'local' }
        }
      },
    }),
    {
      name: 'arogya-spandhana-qr-v1',
    }
  )
)
