import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import GuestRoute from './components/auth/GuestRoute'
import {
  ApplicationsPage,
  DashboardPage,
  IncidentsPage,
  MetricsPage,
  ServicesPage,
  ThresholdsPage,
} from './pages/Pages'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import './App.css'

function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/metrics" element={<MetricsPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/thresholds" element={<ThresholdsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App