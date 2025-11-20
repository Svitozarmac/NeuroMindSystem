import { Upload, LogOut, User, Database, FileText, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDataSource } from '../../context/DataSourceContext';

interface HeaderProps {
  onUploadCSV: () => void;
}

const Header = ({ onUploadCSV }: HeaderProps) => {
  const { user, logout } = useAuth();
  const { dataSource, setDataSource, isDatabaseMode, isCSVMode, isReadOnly } = useDataSource();

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              EvidentIQ Studies Dashboard
            </h1>
            <p className="mt-1 text-base text-gray-500">
              Manage and monitor your clinical trials in one centralized platform
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Data Source Selector */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Data Source:</label>
              <select
                value={dataSource}
                onChange={(e) => setDataSource(e.target.value as 'database' | 'csv')}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="database">Database</option>
                <option value="csv">CSV File</option>
              </select>
              
              {/* Read-only indicator */}
              {isReadOnly && (
                <div className="flex items-center px-2 py-1 bg-yellow-100 text-yellow-800 rounded-md text-xs font-medium">
                  <Lock className="h-3 w-3 mr-1" />
                  Read-only
                </div>
              )}
            </div>

            {/* Upload CSV Button - only show in CSV mode */}
            {isCSVMode && (
              <button
                onClick={onUploadCSV}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 ease-in-out"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload CSV
              </button>
            )}
            
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-700">{user?.username}</span>
              <button
                onClick={logout}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;