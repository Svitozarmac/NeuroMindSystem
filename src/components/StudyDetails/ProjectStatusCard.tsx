import type { Study } from '../../types/study';
import { formatDate } from '../../utils/dateUtils';
import StatusBadge from '../common/StatusBadge';

interface ProjectStatusCardProps {
  study: Study;
}

const ProjectStatusCard = ({ study }: ProjectStatusCardProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column - Dates */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <p className="text-lg text-gray-900">
              {study.PROJECT_START_DATE ? formatDate(study.PROJECT_START_DATE) : '—'}
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <p className="text-lg text-gray-900">
              {study.PROJECT_END_DATE ? formatDate(study.PROJECT_END_DATE) : '—'}
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Updated
            </label>
            <p className="text-lg text-gray-900">
              {study.last_modified ? formatDate(study.last_modified) : '—'}
            </p>
          </div>
        </div>

        {/* Right Column - Status */}
        <div className="flex items-center justify-center">
          <div className="text-center">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Status
            </label>
            <StatusBadge status={study.CONTRACT_STATUS} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectStatusCard;