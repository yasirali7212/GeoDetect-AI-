import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { useAnalysisHistory } from "@/hooks/useAnalysisHistory";
import { LandingPage } from "@/pages/LandingPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { AnalyzePage } from "@/pages/AnalyzePage";
import { ResultsPage } from "@/pages/ResultsPage";

export default function App() {
  const { history, activeRecord, setActiveId, addRecord, clearHistory } = useAnalysisHistory();

  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                history={history}
                onSelectRecord={setActiveId}
                onClearHistory={clearHistory}
              />
            }
          />
          <Route
            path="/analyze"
            element={<AnalyzePage onAnalysisComplete={addRecord} />}
          />
          <Route path="/results" element={<ResultsPage record={activeRecord} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
