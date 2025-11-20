import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAppState } from '../hooks/useAppState';
import Dashboard from '../pages/Dashboard';
import StudyDetails from '../pages/StudyDetails';
import ChangesHistoryPage from '../pages/ChangesHistoryPage';
import { AppStateProvider } from '../context/AppStateContext';
import ProtectedRoute from './Auth/ProtectedRoute';

const AppContent = () => {
  const appState = useAppState();

  return (
    <AppStateProvider value={appState}>
      <Router>
        <div className="min-h-screen bg-white">
          <Routes>
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/study/:id" element={
              <ProtectedRoute>
                <StudyDetails />
              </ProtectedRoute>
            } />
            <Route path="/changes-history" element={
              <ProtectedRoute>
                <ChangesHistoryPage />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AppStateProvider>
  );
};

export default AppContent;
