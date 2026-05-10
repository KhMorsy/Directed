import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DirectedProvider } from './directed/context'
import { LandingPage } from './pages/LandingPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { DashboardLayout, DashboardHome } from './pages/DashboardPage'
import { GeneratePage } from './pages/GeneratePage'
import { AgentsPage } from './pages/AgentsPage'

export default function App() {
  return (
    <DirectedProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/setup" element={<OnboardingPage />} />
          <Route path="/generate" element={<GeneratePage />} />
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardHome />} />
            <Route path="/agents" element={<AgentsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DirectedProvider>
  )
}
