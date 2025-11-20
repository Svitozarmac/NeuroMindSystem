import { AuthProvider } from './context/AuthContext';
import { DataSourceProvider } from './context/DataSourceContext';
import { SnapshotProvider } from './context/SnapshotContext';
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