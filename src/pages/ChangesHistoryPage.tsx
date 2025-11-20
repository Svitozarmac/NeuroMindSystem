import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Clock, History } from 'lucide-react';
import { useAppStateContext } from '../context/AppStateContext';
import { formatChangeAge } from '../utils/changeTracking';
import FilterableColumnHeader from '../components/Dashboard/FilterableColumnHeader';
import { applyChangeRecordFilters, sortChangeRecords } from '../utils/changeRecordFilters';
import type { Study } from '../types/study';

export interface ChangeRecord {
  studyId: string;
  studyName: string;
  customerName: string;
  fieldName: string;
  timestamp: string;
  previousValue: any;
  currentValue: any;
}

const ChangesHistoryPage = () => {
  const navigate = useNavigate();
  const { appState } = useAppStateContext();

  // Get all changes from all studies
  const getAllChanges = (): ChangeRecord[] => {
    const allChanges: ChangeRecord[] = [];

    appState.studies.forEach((study: Study) => {
      if (!study.modified_fields || !study.previous_values) {
        return;
      }

      Object.entries(study.modified_fields).forEach(([fieldName, timestamp]) => {
        const previousValue = study.previous_values?.[fieldName];
        const currentValue = study[fieldName as keyof Study];

        allChanges.push({
          studyId: study.ID,
          studyName: study.STUDY_NAME,
          customerName: study.CUSTOMER_NAME,
          fieldName,
          timestamp,
          previousValue,
          currentValue
        });
      });
    });

    // Sort by timestamp, most recent first
    return allChanges.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  };

  const allChanges = useMemo(() => getAllChanges(), [appState.studies]);

  // Filter state
  const [filters, setFilters] = useState<Record<string, { type: 'text' | 'date' | 'number' | 'module' | 'status'; value: any }>>({});

  // Create adapter: convert ChangeRecord[] to Study-like objects for FilterableColumnHeader
  const changesAsStudies = useMemo(() => {
    return allChanges.map(change => ({
      ID: change.studyId,
      STUDY_NAME: change.studyName,
      CUSTOMER_NAME: change.customerName,
      fieldName: change.fieldName,
      previousValue: String(change.previousValue || ''),
      currentValue: String(change.currentValue || ''),
      LAST_CONNECTION_DATE: change.timestamp, // For date filtering
    } as Partial<Study>));
  }, [allChanges]);

  // Apply filters and sorting
  const filteredChanges = useMemo(() => {
    let filtered = allChanges;
    filtered = applyChangeRecordFilters(filtered, filters);
    filtered = sortChangeRecords(filtered, filters);
    return filtered;
  }, [allChanges, filters]);

  // Define columns for the table
  const columns = [
    { id: 'studyId', label: 'Study ID', visible: true },
    { id: 'studyName', label: 'Study Name', visible: true },
    { id: 'customerName', label: 'Customer', visible: true },
    { id: 'fieldName', label: 'Field', visible: true },
    { id: 'previousValue', label: 'Previous Value', visible: true },
    { id: 'currentValue', label: 'Current Value', visible: true },
    { id: 'timestamp', label: 'Changed', visible: true },
  ];

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return 'null';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'string' && value === '') return 'empty';
    return String(value);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get human-readable field names
  const getFieldLabel = (fieldName: string): string => {
    const fieldLabels: Record<string, string> = {
      'STUDY_NAME': 'Study Name',
      'STUDY_ACRONYM': 'Study Acronym',
      'CUSTOMER_NAME': 'Customer Name',
      'CUSTOMER_ID': 'Customer ID',
      'CONTRACT_STATUS': 'Status',
      'NUMBER_OF_PATIENTS': 'Number of Patients',
      'NUMBER_OF_SITES': 'Number of Sites',
      'NUMBER_OF_USERS': 'Number of Users',
      'LAST_CONNECTION_DATE': 'Last Connection Date',
      'PROJECT_START_DATE': 'Project Start Date',
      'PROJECT_END_DATE': 'Project End Date',
      'STUDY_DATABASE_NAME': 'Study Database Name',
      'HUBSPOT_ID': 'HubSpot ID',
      'VERSION_NUMBER': 'Version Number',
      'COMMENTS': 'Comments',
      'STATUS': 'Study Status',
      'DEV_PHASE_START_DATE': 'Dev Phase Start Date',
      'TEST_PHASE_START_DATE': 'Test Phase Start Date',
      'PROD_PHASE_START_DATE': 'Prod Phase Start Date',
      'CLOSE_DATE': 'Close Date',
      'ARCHIVING_DATE': 'Archiving Date',
      'WIPING_DATE': 'Wiping Date',
      'FIRST_CONNECTION_DATE': 'First Connection Date',
      'PLANNED_START_DATE': 'Planned Start Date',
      'PLANNED_END_DATE': 'Planned End Date',
      'EXECUTION_DATE': 'Execution Date',
      'NUMBER_OF_DICOM_IMAGES': 'Number of DICOM Images',
      'NUMBER_OF_FORM_PAGES': 'Number of Form Pages',
      'NUMBER_OF_EDIT_CHECKS': 'Number of Edit Checks',
      'ASSUMPTION_OF_CRF_ITEMS': 'Assumption of CRF Items',
      'NUMBER_OF_VISITS': 'Number of Visits',
      'AUTO_RENEWAL': 'Auto Renewal',
      'PERIOD_OF_AUTO_RENEWAL_IN_MONTHS': 'Period of Auto Renewal (Months)',
      'CPI_INFLATION_ADJUSTMENT': 'CPI Inflation Adjustment',
    };
    return fieldLabels[fieldName] || fieldName;
  };

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <History className="h-6 w-6 text-green-600 mr-3" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Changes History</h1>
            <p className="text-sm text-gray-500 mt-1">
              All field changes across all studies, sorted from latest to earliest
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <X className="h-4 w-4 mr-2" />
          Close
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {filteredChanges.length === 0 && allChanges.length > 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Clock className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium">No changes match your filters</p>
            <p className="text-sm mt-2">Try adjusting your filter criteria</p>
          </div>
        ) : filteredChanges.length === 0 && allChanges.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Clock className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium">No changes recorded</p>
            <p className="text-sm mt-2">No field changes have been tracked yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    {columns.map((column) => {
                      // Map column types
                      const columnType = column.id === 'timestamp' ? 'date' : 'text';
                      
                      return (
                        <FilterableColumnHeader
                          key={column.id}
                          column={column}
                          studies={changesAsStudies as Study[]}
                          filters={filters}
                          onFiltersChange={setFilters}
                          showUsageComparison={false}
                          headerStyle={{ position: 'sticky', top: 0, zIndex: 10, background: '#F9FAFB' }}
                          headerClassName=""
                          usePortal={true}
                        />
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredChanges.map((change, index) => {
                    const changeAge = (new Date().getTime() - new Date(change.timestamp).getTime()) / (1000 * 60 * 60);
                    return (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                          {change.studyId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {change.studyName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {change.customerName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {getFieldLabel(change.fieldName)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            {formatValue(change.previousValue)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {formatValue(change.currentValue)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 text-gray-400 mr-1" />
                            <span>{formatChangeAge(changeAge)}</span>
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {formatDate(change.timestamp)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing {filteredChanges.length} of {allChanges.length} change{filteredChanges.length !== 1 ? 's' : ''} across all studies
              </p>
              {Object.keys(filters).length > 0 && (
                <button
                  onClick={() => setFilters({})}
                  className="text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChangesHistoryPage;

