import type { Study } from '../../types/study';
import { formatDate } from '../../utils/dateUtils';

interface DatesTabProps {
  study: Study;
}

const DatesTab = ({ study }: DatesTabProps) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Study Dates</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Connection Dates - Top Left */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Connection Dates</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  First Connection Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.FIRST_CONNECTION_DATE ? formatDate(study.FIRST_CONNECTION_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Last Connection Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.LAST_CONNECTION_DATE ? formatDate(study.LAST_CONNECTION_DATE) : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Phase Dates - Top Right */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Phase Dates</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Dev Phase Start Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.DEV_PHASE_START_DATE ? formatDate(study.DEV_PHASE_START_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Test Phase Start Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.TEST_PHASE_START_DATE ? formatDate(study.TEST_PHASE_START_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Prod Phase Start Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.PROD_PHASE_START_DATE ? formatDate(study.PROD_PHASE_START_DATE) : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Study Timeline - Bottom Left */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Study Timeline</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Planned Start Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.PLANNED_START_DATE ? formatDate(study.PLANNED_START_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Planned End Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.PLANNED_END_DATE ? formatDate(study.PLANNED_END_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Actual Start Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.PROJECT_START_DATE ? formatDate(study.PROJECT_START_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Actual End Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.PROJECT_END_DATE ? formatDate(study.PROJECT_END_DATE) : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Other Dates - Bottom Right */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Other Dates</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Execution Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.EXECUTION_DATE ? formatDate(study.EXECUTION_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Archiving Date
                </label>
                <p className="text-sm text-gray-900">
                  {study.ARCHIVING_DATE ? formatDate(study.ARCHIVING_DATE) : '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Last Update
                </label>
                <p className="text-sm text-gray-900">
                  {study.last_modified ? formatDate(study.last_modified) : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Auto-Renewal Information */}
        {(study.AUTO_RENEWAL || study.PERIOD_OF_AUTO_RENEWAL_IN_MONTHS) && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-md font-medium text-gray-900 mb-4">Auto-Renewal Information</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {study.AUTO_RENEWAL && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Auto Renewal
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-900">{study.AUTO_RENEWAL}</p>
                  </div>
                </div>
              )}
              
              {study.PERIOD_OF_AUTO_RENEWAL_IN_MONTHS && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Renewal Period
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-900">{study.PERIOD_OF_AUTO_RENEWAL_IN_MONTHS} months</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatesTab;