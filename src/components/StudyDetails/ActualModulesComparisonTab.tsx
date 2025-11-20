import type { Study } from '../../types/study';
import { 
  FileText, 
  FormInput, 
  BookOpen, 
  Activity, 
  FileCheck, 
  Package, 
  MessageSquare, 
  Video, 
  CloudOff, 
  Pill, 
  Database, 
  Gift 
} from 'lucide-react';

interface ActualModulesComparisonTabProps {
  study: Study;
}

const ActualModulesComparisonTab = ({ study }: ActualModulesComparisonTabProps) => {

  // Define the specific modules we want to show
  const contractedModuleConfig = [
    { key: 'USE_OFFLINE', icon: CloudOff, label: 'Offline' },
    { key: 'USE_DICOM', icon: FileText, label: 'DICOM Integration' },
    { key: 'USE_VIDEO_CONFERENCING', icon: Video, label: 'Video Conferencing' },
    { key: 'USE_WHODRUG', icon: Pill, label: 'WHODrug' },
    { key: 'USE_MEDDRA', icon: Database, label: 'MedDRA' },
    { key: 'USE_EPRO', icon: FormInput, label: 'ePRO' },
    { key: 'USE_EDIARY', icon: BookOpen, label: 'eDiary' },
    { key: 'USE_ECONSENT', icon: FileCheck, label: 'eConsent' },
    { key: 'USE_IRWS', icon: Activity, label: 'IVRS' },
    { key: 'USE_SUPPLY_MANAGEMENT', icon: Package, label: 'Supply Management' },
    { key: 'USE_SMS', icon: MessageSquare, label: 'SMS' },
    { key: 'USE_RYBBON_BHN_AWARDS', icon: Gift, label: 'Rewards' },
  ];

  const actualModuleConfig = [
    { key: 'ACTUAL_USE_OFFLINE', icon: CloudOff, label: 'Offline' },
    { key: 'ACTUAL_USE_DICOM', icon: FileText, label: 'DICOM Integration' },
    { key: 'ACTUAL_USE_VIDEO_CONFERENCING', icon: Video, label: 'Video Conferencing' },
    { key: 'ACTUAL_USE_WHODRUG', icon: Pill, label: 'WHODrug' },
    { key: 'ACTUAL_USE_MEDDRA', icon: Database, label: 'MedDRA' },
    { key: 'ACTUAL_USE_EPRO', icon: FormInput, label: 'ePRO' },
    { key: 'ACTUAL_USE_EDIARY', icon: BookOpen, label: 'eDiary' },
    { key: 'ACTUAL_USE_ECONSENT', icon: FileCheck, label: 'eConsent' },
    { key: 'ACTUAL_USE_IRWS', icon: Activity, label: 'IVRS' },
    { key: 'ACTUAL_USE_SUPPLY_MANAGEMENT', icon: Package, label: 'Supply Management' },
    { key: 'ACTUAL_USE_SMS', icon: MessageSquare, label: 'SMS' },
    { key: 'ACTUAL_USE_RYBBON_BHN_AWARDS', icon: Gift, label: 'Rewards' },
  ];

  // Helper function to check if a module is enabled
  const isModuleEnabled = (value: any): boolean => {
    return value === '1' || value === 'true' || value === 'yes' || (value && value.trim() !== '');
  };

  const renderModuleTile = (module: { key: string; icon: any; label: string }, isEnabled: boolean) => {
    const IconComponent = module.icon;
    
    return (
      <div
        key={module.key}
        className={`p-3 rounded-lg border ${
          isEnabled 
            ? 'bg-green-50 border-green-200' 
            : 'bg-gray-50 border-gray-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <IconComponent className={`h-4 w-4 mr-2 ${
              isEnabled ? 'text-green-600' : 'text-gray-400'
            }`} />
            <span className={`text-sm font-medium ${
              isEnabled ? 'text-green-900' : 'text-gray-600'
            }`}>
              {module.label}
            </span>
          </div>
          
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            isEnabled 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            {isEnabled ? 'Enabled' : 'Disabled'}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contracted Modules */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Modules (Contracted)
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Contracted modules from CSV. Green = enabled, Grey = disabled.
          </p>
          
          <div className="space-y-3">
            {contractedModuleConfig.map(module => {
              const isEnabled = isModuleEnabled(study[module.key as keyof Study]);
              return renderModuleTile(module, isEnabled);
            })}
          </div>
        </div>

        {/* Actual Modules */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Actual Modules (In Use)
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Actual modules from CSV. Green = enabled, Grey = disabled.
          </p>
          
          <div className="space-y-3">
            {actualModuleConfig.map(module => {
              const isEnabled = isModuleEnabled(study[module.key as keyof Study]);
              return renderModuleTile(module, isEnabled);
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActualModulesComparisonTab;