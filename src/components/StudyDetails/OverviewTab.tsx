import type { Study } from '../../types/study';
import { formatDate } from '../../utils/dateUtils';
import StatusBadge from '../common/StatusBadge';

interface OverviewTabProps {
  study: Study;
}

const OverviewTab = ({ study }: OverviewTabProps) => {
  const comments = study.COMMENTS ? study.COMMENTS.split(/[;\n]/).filter(c => c.trim()) : [];

  return (
    <div className="space-y-6">
      {/* Study Information */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Study Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Study ID
              </label>
              <p className="text-gray-900">{study.ID}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Name
              </label>
              <p className="text-gray-900">{study.CUSTOMER_NAME}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <StatusBadge status={study.CONTRACT_STATUS} />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Study Name
              </label>
              <p className="text-gray-900">{study.STUDY_NAME}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer ID
              </label>
              <p className="text-gray-900">{study.CUSTOMER_ID}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                HubSpot ID
              </label>
              <p className="text-gray-900">{study.HUBSPOT_ID || '—'}</p>
            </div>
          </div>
        </div>

        {/* Right Column Links */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex flex-wrap gap-4 text-sm">
            <button
              disabled
              className="text-gray-400 cursor-not-allowed"
            >
              Study Database: View Database
            </button>
            <span className="text-gray-500">
              Last Updated: {study.last_modified ? formatDate(study.last_modified) : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Comments */}
      {comments.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments</h3>
          <ul className="space-y-2">
            {comments.map((comment, index) => (
              <li key={index} className="flex items-start">
                <span className="flex-shrink-0 w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3"></span>
                <span className="text-gray-700">{comment.trim()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default OverviewTab;