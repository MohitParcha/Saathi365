import { Navigate, Route, Routes } from 'react-router-dom'
import { SaathiProvider } from './context/SaathiContext'
import { AppShell } from './components/layout/AppShell'
import { OverviewPage } from './pages/OverviewPage'
import { NudgesPage } from './pages/NudgesPage'
import { JourneyPage } from './pages/JourneyPage'
import { MissionsPage } from './pages/MissionsPage'
import { FamilyCirclePage } from './pages/FamilyCirclePage'
import { CompanionPage } from './pages/CompanionPage'
import { CareTeamPage } from './pages/CareTeamPage'
import { AnalyticsPage } from './pages/AnalyticsPage'

export function App() {
  return (
    <SaathiProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/nudges" element={<NudgesPage />} />
          <Route path="/journey" element={<JourneyPage />} />
          <Route path="/missions" element={<MissionsPage />} />
          <Route path="/family" element={<FamilyCirclePage />} />
          <Route path="/companion" element={<CompanionPage />} />
          <Route path="/care-team" element={<CareTeamPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </SaathiProvider>
  )
}

export default App
