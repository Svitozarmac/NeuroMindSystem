import type { Study } from '../../types/study';
import { 
  Users, 
  TestTube, 
  MapPin, 
  UserCheck, 
  Image, 
  FileText, 
  CheckCircle, 
  Database, 
  BarChart3, 
  Calendar 
} from 'lucide-react';

interface ActualUsageInputTabProps {
  study: Study;
}

const ActualUsageInputTab = ({ study }: ActualUsageInputTabProps) => {

  const usageFields = [
    { 
      key: 'ACTUAL_NUMBER_OF_REEL_PATIENTS', 
      icon: Users, 
      label: 'Real Patients', 
      description: 'Number of real patients enrolled',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_TEST_PATIENTS', 
      icon: TestTube, 
      label: 'Test Patients', 
      description: 'Number of test patients used',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_SITES', 
      icon: MapPin, 
      label: 'Sites', 
      description: 'Number of clinical sites',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_USERS', 
      icon: UserCheck, 
      label: 'Users', 
      description: 'Number of system users',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_DICOM_IMAGES', 
      icon: Image, 
      label: 'DICOM Images', 
      description: 'Number of DICOM images stored',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_PAGES_FORMS', 
      icon: FileText, 
      label: 'Form Pages', 
      description: 'Number of form pages created',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_EDIT_CHECKS', 
      icon: CheckCircle, 
      label: 'Edit Checks', 
      description: 'Number of edit checks implemented',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_ECRF_ITEMS', 
      icon: Database, 
      label: 'eCRF Items', 
      description: 'Number of eCRF items created',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_DATAPOINTS', 
      icon: BarChart3, 
      label: 'Data Points', 
      description: 'Total number of data points collected',
      type: 'number'
    },
    { 
      key: 'ACTUAL_NUMBER_OF_VISITS', 
      icon: Calendar, 
      label: 'Visits', 
      description: 'Number of patient visits',
      type: 'number'
    },
  ];


  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Actual Usage Data
        </h3>
        <p className="text-gray-600 mb-6">
          View the actual numbers for this study's usage metrics.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {usageFields.map(({ key, icon: IconComponent, label, description }) => {
            const value = study[key as keyof Study];
            const displayValue = value ? String(value) : 'Not specified';
            
            return (
              <div key={key} className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <div className="flex items-center">
                    <IconComponent className="h-4 w-4 mr-2 text-gray-500" />
                    {label}
                  </div>
                </label>
                <p className="text-xs text-gray-500 mb-2">{description}</p>
                <div className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-900">
                  {displayValue}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

export default ActualUsageInputTab;