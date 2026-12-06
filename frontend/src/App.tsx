import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { useApiHealth } from "@/hooks/useApiHealth";
import { useAnalysisHistory } from "@/hooks/useAnalysisHistory";
import { LandingPage } from "@/pages/LandingPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { AnalyzePage } from "@/pages/AnalyzePage";
import { ResultsPage } from "@/pages/ResultsPage";
import { ModelInfoPage } from "@/pages/ModelInfoPage";

export default function App() {
  const { status: apiStatus, refresh: refreshHealth } = useApiHealth();
  const { history, activeRecord, setActiveId, addRecord, clearHistory } = useAnalysisHistory();

  return (
    <BrowserRouter>
      <AppShell apiStatus={apiStatus} onRefreshHealth={() => void refreshHealth()}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                history={history}
                apiStatus={apiStatus}
                onSelectRecord={setActiveId}
                onClearHistory={clearHistory}
              />
            }
          />
          <Route
            path="/analyze"
            element={<AnalyzePage apiStatus={apiStatus} onAnalysisComplete={addRecord} />}
          />
          <Route path="/results" element={<ResultsPage record={activeRecord} />} />
          <Route path="/model" element={<ModelInfoPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
