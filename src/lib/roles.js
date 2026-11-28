// Single source of truth for the four interfaces. `stage` = roadmap stage that builds the real screen.
export const ROLES = {
  patient: {
    label: 'Patient',
    blurb: 'Report an emergency, see first-aid steps and find a hospital in your district.',
    stage: 2,
    nav: [
      { label: 'Home', path: '' },
      { label: 'My details', path: 'details' },
      { label: 'Emergency Medical QR ID', path: 'qr-id' },
      { label: 'Report emergency', path: 'report' },
      { label: 'First aid', path: 'first-aid' },
      { label: 'Hospitals', path: 'hospitals' },
      { label: 'Scan Emergency QR', path: 'scan-qr' },
    ],
  },
  responder: {
    label: 'Responder',
    blurb: 'See incoming requests, accept or decline, and update status through hand-over.',
    stage: 5,
    nav: [
      { label: 'Home', path: '' },
      { label: 'Incoming requests', path: 'requests' },
      { label: 'Active case', path: 'active' },
      { label: 'Scan Patient Medical QR', path: 'scan-qr' },
    ],
  },
  doctor: {
    label: 'Doctor',
    blurb: 'View medical information that patients have chosen to share with you.',
    stage: 6,
    nav: [
      { label: 'Home', path: '' },
      { label: 'Shared records', path: 'records' },
    ],
  },
  admin: {
    label: 'Admin',
    blurb: 'Manage the hospital directory, first-aid content and responder availability.',
    stage: 9,
    nav: [
      { label: 'Home', path: '' },
      { label: 'Hospitals', path: 'hospitals' },
      { label: 'First-aid content', path: 'content' },
      { label: 'Responders', path: 'responders' },
    ],
  },
}
