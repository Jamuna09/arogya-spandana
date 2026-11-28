import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import { useLanguageSync } from './store/useUiStore.js'
import PatientHome from './pages/patient/PatientHome.jsx'
import PatientDetails from './pages/patient/PatientDetails.jsx'
import EmergencyMedicalQr from './pages/patient/EmergencyMedicalQr.jsx'
import ReportEmergency from './pages/patient/ReportEmergency.jsx'
import FirstAid from './pages/patient/FirstAid.jsx'
import Hospitals from './pages/patient/Hospitals.jsx'
import ResponderHome from './pages/responder/ResponderHome.jsx'
import IncomingRequests from './pages/responder/IncomingRequests.jsx'
import ActiveCase from './pages/responder/ActiveCase.jsx'
import ScanEmergencyQr from './pages/qr/ScanEmergencyQr.jsx'
import DoctorRecords from './pages/doctor/DoctorRecords.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'

export default function App() {
  useLanguageSync()

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/scan-qr" element={<ScanEmergencyQr actorRole="responder" />} />
      <Route path="/scan-qr/:qrId" element={<ScanEmergencyQr actorRole="responder" />} />

      <Route path="/patient" element={<DashboardLayout role="patient" />}>
        <Route index element={<PatientHome />} />
        <Route path="details" element={<PatientDetails />} />
        <Route path="qr-id" element={<EmergencyMedicalQr />} />
        <Route path="report" element={<ReportEmergency />} />
        <Route path="first-aid" element={<FirstAid />} />
        <Route path="hospitals" element={<Hospitals />} />
        <Route path="scan-qr" element={<ScanEmergencyQr actorRole="patient" embedded />} />
      </Route>

      <Route path="/responder" element={<DashboardLayout role="responder" />}>
        <Route index element={<ResponderHome />} />
        <Route path="requests" element={<IncomingRequests />} />
        <Route path="active" element={<ActiveCase />} />
        <Route path="scan-qr" element={<ScanEmergencyQr actorRole="responder" embedded />} />
      </Route>

      <Route path="/doctor" element={<DashboardLayout role="doctor" />}>
        <Route index element={<DoctorRecords />} />
        <Route path="records" element={<DoctorRecords page="Shared records" />} />
      </Route>

      <Route path="/admin" element={<DashboardLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="hospitals" element={<AdminDashboard page="Hospitals" />} />
        <Route path="content" element={<AdminDashboard page="First-aid content" />} />
        <Route path="responders" element={<AdminDashboard page="Responders" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
