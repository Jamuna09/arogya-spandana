import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  INITIAL_REQUESTS,
  SAMPLE_FIRST_AID_GUIDES,
  SAMPLE_HOSPITALS,
  SAMPLE_RESPONDERS,
} from '../lib/sampleData.js'

export const REQUEST_STATUS_FLOW = [
  'Accepted',
  'En route',
  'On scene',
  'Transporting',
  'Handed over',
]

function formatNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const DEFAULT_PATIENT_PROFILE = {
  name: 'Asha Devi',
  age: '42',
  phone: '+91 98455 12034',
  district: 'Mysuru',
  bloodGroup: 'A+',
  allergies: 'Sulfa drugs',
  chronicConditions: 'Mild asthma',
  medications: 'Salbutamol inhaler (as needed)',
  emergencyContactName: 'Karthik Rao (Brother)',
  emergencyContactPhone: '+91 98455 12099',
}

const DEFAULT_PATIENT_CONSENT = {
  shareIdentity: true,
  shareMedicalSummary: true,
  shareAllergiesAndMeds: true,
  shareEmergencyContact: true,
  shareWithDoctor: true,
}

function buildAuthorisedSnapshot(profile, consent) {
  return {
    consent: { ...consent },
    name: consent.shareIdentity ? profile.name : '',
    age: consent.shareIdentity ? profile.age : '',
    phone: consent.shareIdentity ? profile.phone : '',
    bloodGroup: consent.shareMedicalSummary ? profile.bloodGroup : '',
    chronicConditions: consent.shareMedicalSummary ? profile.chronicConditions : '',
    allergies: consent.shareAllergiesAndMeds ? profile.allergies : '',
    medications: consent.shareAllergiesAndMeds ? profile.medications : '',
    emergencyContactName: consent.shareEmergencyContact ? profile.emergencyContactName : '',
    emergencyContactPhone: consent.shareEmergencyContact ? profile.emergencyContactPhone : '',
  }
}

export const useEmergencyStore = create(
  persist(
    (set, get) => ({
      patientProfile: DEFAULT_PATIENT_PROFILE,
      patientConsent: DEFAULT_PATIENT_CONSENT,
      activePatientRequestId: null,
      requests: INITIAL_REQUESTS,
      activeResponderId: 'resp-108-a',
      responderAvailability: 'Available',
      activeCaseId: 'REQ-5039',
      hospitals: SAMPLE_HOSPITALS,
      firstAidGuides: SAMPLE_FIRST_AID_GUIDES,
      responders: SAMPLE_RESPONDERS,

      updatePatientProfile: (patch) =>
        set((s) => ({ patientProfile: { ...s.patientProfile, ...patch } })),

      updatePatientConsent: (patch) =>
        set((s) => ({ patientConsent: { ...s.patientConsent, ...patch } })),

      submitEmergencyRequest: ({
        categoryId,
        categoryLabel,
        symptoms,
        severity,
        reasons,
        location,
        hospitalId,
        hospitalName,
      }) => {
        const state = get()
        const now = formatNow()
        const id = `REQ-${Math.floor(5050 + Math.random() * 900)}`
        const newReq = {
          id,
          createdAt: now,
          updatedAt: now,
          category: categoryLabel,
          categoryId,
          symptoms: symptoms.trim() || `${categoryLabel} reported`,
          severity,
          reasons,
          location,
          hospitalId: hospitalId || null,
          hospitalName: hospitalName || 'Nearest suitable hospital',
          status: 'Pending',
          assignedResponderId: null,
          assignedResponderName: null,
          declineReason: '',
          responderNotes: '',
          authorisedInfo: buildAuthorisedSnapshot(state.patientProfile, state.patientConsent),
          timeline: [
            {
              status: 'Pending',
              time: now,
              note: `Request submitted (${location.source === 'gps' ? 'GPS shared' : 'manual location'}) with patient-authorised details.`,
            },
          ],
        }
        set((s) => ({
          requests: [newReq, ...s.requests],
          activePatientRequestId: id,
        }))
        return newReq
      },

      setActivePatientRequestId: (id) => set({ activePatientRequestId: id }),

      setActiveResponderId: (id) => set({ activeResponderId: id }),

      setResponderAvailability: (status) =>
        set((s) => ({
          responderAvailability: status,
          responders: s.responders.map((r) =>
            r.id === s.activeResponderId ? { ...r, status } : r
          ),
        })),

      setActiveCaseId: (id) => set({ activeCaseId: id }),

      acceptRequest: (requestId, note = '') =>
        set((s) => {
          const responder = s.responders.find((r) => r.id === s.activeResponderId)
          const unitLabel = responder ? `${responder.unitName} (${responder.lead.split(' (')[0]})` : 'Responder Unit'
          const now = formatNow()
          return {
            activeCaseId: requestId,
            responderAvailability: 'On case',
            responders: s.responders.map((r) =>
              r.id === s.activeResponderId ? { ...r, status: 'On case', activeCases: r.activeCases + 1 } : r
            ),
            requests: s.requests.map((req) =>
              req.id === requestId
                ? {
                    ...req,
                    status: 'Accepted',
                    updatedAt: now,
                    assignedResponderId: s.activeResponderId,
                    assignedResponderName: unitLabel,
                    timeline: [
                      ...req.timeline,
                      { status: 'Accepted', time: now, note: note || `Accepted by ${unitLabel}.` },
                    ],
                  }
                : req
            ),
          }
        }),

      declineRequest: (requestId, reason = 'Unit currently unavailable or out of coverage zone') =>
        set((s) => {
          const now = formatNow()
          return {
            requests: s.requests.map((req) =>
              req.id === requestId
                ? {
                    ...req,
                    status: 'Declined',
                    updatedAt: now,
                    declineReason: reason,
                    timeline: [
                      ...req.timeline,
                      { status: 'Declined', time: now, note: `Declined: ${reason}` },
                    ],
                  }
                : req
            ),
          }
        }),

      updateRequestStatus: (requestId, nextStatus, note = '') =>
        set((s) => {
          const now = formatNow()
          const isFinished = nextStatus === 'Handed over'
          return {
            responderAvailability: isFinished ? 'Available' : s.responderAvailability,
            responders: isFinished
              ? s.responders.map((r) =>
                  r.id === s.activeResponderId
                    ? { ...r, status: 'Available', activeCases: Math.max(0, r.activeCases - 1) }
                    : r
                )
              : s.responders,
            requests: s.requests.map((req) =>
              req.id === requestId
                ? {
                    ...req,
                    status: nextStatus,
                    updatedAt: now,
                    timeline: [
                      ...req.timeline,
                      {
                        status: nextStatus,
                        time: now,
                        note: note || `Status updated to ${nextStatus}.`,
                      },
                    ],
                  }
                : req
            ),
          }
        }),

      updateResponderNotes: (requestId, responderNotes) =>
        set((s) => ({
          requests: s.requests.map((req) =>
            req.id === requestId ? { ...req, responderNotes, updatedAt: formatNow() } : req
          ),
        })),

      toggleHospitalAccepting: (hospitalId) =>
        set((s) => ({
          hospitals: s.hospitals.map((h) =>
            h.id === hospitalId ? { ...h, acceptingEmergency: !h.acceptingEmergency } : h
          ),
        })),

      toggleFirstAidEnabled: (guideId) =>
        set((s) => ({
          firstAidGuides: s.firstAidGuides.map((g) =>
            g.id === guideId ? { ...g, enabled: !g.enabled } : g
          ),
        })),

      toggleAdminResponderStatus: (responderId) =>
        set((s) => {
          const order = ['Available', 'On case', 'Off duty']
          return {
            responders: s.responders.map((r) => {
              if (r.id !== responderId) return r
              const next = order[(order.indexOf(r.status) + 1) % order.length]
              return { ...r, status: next }
            }),
          }
        }),

      resetDemoData: () =>
        set({
          patientProfile: DEFAULT_PATIENT_PROFILE,
          patientConsent: DEFAULT_PATIENT_CONSENT,
          activePatientRequestId: null,
          requests: INITIAL_REQUESTS,
          activeResponderId: 'resp-108-a',
          responderAvailability: 'Available',
          activeCaseId: 'REQ-5039',
          hospitals: SAMPLE_HOSPITALS,
          firstAidGuides: SAMPLE_FIRST_AID_GUIDES,
          responders: SAMPLE_RESPONDERS,
        }),
    }),
    {
      name: 'arogya-spandhana-demo-v1',
    }
  )
)
