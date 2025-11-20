import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Edit3, FileText, Trash2 } from 'lucide-react';
import { useAppStateContext } from '../context/AppStateContext';
import { useDataSource } from '../context/DataSourceContext';
import { databaseService } from '../services/databaseService';
import ProjectStatusCard from '../components/StudyDetails/ProjectStatusCard';
import TabNavigation from '../components/StudyDetails/TabNavigation';
import OverviewTab from '../components/StudyDetails/OverviewTab';
import ActualUsageInputTab from '../components/StudyDetails/ActualUsageInputTab';
import ActualModulesComparisonTab from '../components/StudyDetails/ActualModulesComparisonTab';
import DatesTab from '../components/StudyDetails/DatesTab';
import NumbersComparisonTab from '../components/StudyDetails/NumbersComparisonTab2';
import HistoryTab from '../components/StudyDetails/HistoryTab';

const StudyDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { getStudyById, getStudyComments } = useAppStateContext();
  const { isReadOnly } = useDataSource();
  const [activeTab, setActiveTab] = useState('overview');

  const study = id ? getStudyById(decodeURIComponent(id)) : undefined;

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      // Backward compatibility for old tab IDs
      if (tabParam === 'numbers-comparison-2') {
        setActiveTab('numbers-comparison');
        return;
      }
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  if (!study) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Study Not Found</h1>
          <p className="text-gray-600 mb-4">The requested study could not be found.</p>
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-800"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleEditStudy = () => {
    // Placeholder for edit functionality
    console.log('Edit study:', study.ID);
  };

  const handleDeleteStudy = async () => {
    if (!window.confirm(`Are you sure you want to delete "${study.STUDY_NAME}"? This will move the study to the deleted table.`)) {
      return;
    }

    try {
      await databaseService.deleteStudy(study.ID);
      alert('Study deleted successfully');
      navigate('/');
    } catch (error) {
      console.error('Error deleting study:', error);
      alert('Failed to delete study: ' + (error as Error).message);
    }
  };

  const handleGenerateReport = () => {
    // Generate and download JSON report
    const report = {
      study: study,
      actualUsage: getStudyComments(study.ID),
      generatedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${study.STUDY_ACRONYM}_report.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab study={study} />;
      case 'actual-usage':
        return <ActualUsageInputTab study={study} />;
      case 'comparison':
        return <ActualModulesComparisonTab study={study} />;
      case 'numbers-comparison':
        return <NumbersComparisonTab study={study} />;
      case 'dates':
        return <DatesTab study={study} />;
      case 'history':
        return <HistoryTab study={study} />;
      default:
        return <OverviewTab study={study} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/')}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {study.STUDY_NAME}
                </h1>
                <p className="text-lg text-gray-600">
                  {study.ID} • {study.CUSTOMER_NAME}
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              {!isReadOnly && (
                <button
                  onClick={handleEditStudy}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Study
                </button>
              )}
              {study.CONTRACT_STATUS !== 'Deleted' && (
                <button
                  onClick={handleDeleteStudy}
                  className="inline-flex items-center px-4 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Study
                </button>
              )}
              <button
                onClick={handleGenerateReport}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gray-800 hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Status Card */}
        <ProjectStatusCard study={study} />

        {/* Tab Navigation */}
        <div className="mt-8">
          <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default StudyDetails;