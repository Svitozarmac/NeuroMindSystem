import { Clock, History } from 'lucide-react';
import type { Study } from '../../types/study';
import { formatChangeAge } from '../../utils/changeTracking';

interface HistoryTabProps {
  study: Study;
}

const HistoryTab = ({ study }: HistoryTabProps) => {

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

  // Get all field changes from modified_fields and previous_values
  const getFieldChanges = () => {
    if (!study.modified_fields || !study.previous_values) {
      return [];
    }

    const changes = Object.entries(study.modified_fields).map(([fieldName, timestamp]) => {
      const previousValue = study.previous_values?.[fieldName];
      const currentValue = study[fieldName as keyof Study];
      
      return {
        fieldName,
        timestamp,
        previousValue,
        currentValue
      };
    });

    // Sort by timestamp, most recent first
    return changes.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  };

  const fieldChanges = getFieldChanges();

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
    <div className="space-y-6">
      {/* Changes History Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <History className="h-5 w-5 text-green-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Changes History</h3>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Field changes for this study with timestamps and previous values
        </p>

        {fieldChanges.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="h-12 w-12 mx-auto mb-2 text-gray-400" />
            <p>No field changes recorded</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Field
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Previous Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Changed
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {fieldChanges.map((change, index) => {
                  const changeAge = (new Date().getTime() - new Date(change.timestamp).getTime()) / (1000 * 60 * 60);
                  return (
                    <tr key={index} className="hover:bg-gray-50">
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
        )}
      </div>
    </div>
  );
};

export default HistoryTab;
