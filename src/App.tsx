import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import StudyDetails from './pages/StudyDetails';
import { AppStateProvider } from './context/AppStateContext';
import { AuthProvider } from './context/AuthContext';
import { DataSourceProvider } from './context/DataSourceContext';
import { SnapshotProvider } from './context/SnapshotContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AppContent from './components/AppContent';

function App() {
  return (
    <DataSourceProvider>
      <AuthProvider>
        <SnapshotProvider>
          <AppContent />
        </SnapshotProvider>
      </AuthProvider>
    </DataSourceProvider>
  );
}

export default App;