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

interface ModuleIconsProps {
  modules: string[];
}

const ModuleIcons = ({ modules }: ModuleIconsProps) => {
  const moduleConfig = {
    USE_DICOM: { icon: FileText, label: 'DICOM' },
    USE_EPRO: { icon: FormInput, label: 'ePRO' },
    USE_EDIARY: { icon: BookOpen, label: 'eDiary' },
    USE_IRWS: { icon: Activity, label: 'IVRS' },
    USE_ECONSENT: { icon: FileCheck, label: 'eConsent' },
    USE_SUPPLY_MANAGEMENT: { icon: Package, label: 'Supply' },
    USE_SMS: { icon: MessageSquare, label: 'SMS' },
    USE_VIDEO_CONFERENCING: { icon: Video, label: 'Video' },
    USE_OFFLINE: { icon: CloudOff, label: 'Offline' },
    USE_WHODRUG: { icon: Pill, label: 'WHODrug' },
    USE_MEDDRA: { icon: Database, label: 'MedDRA' },
    USE_RYBBON_BHN_AWARDS: { icon: Gift, label: 'Rewards' },
  };

  if (modules.length === 0) {
    return (
      <div className="text-xs text-gray-400">
        No modules
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-1">
      {modules.map((module) => {
        const config = moduleConfig[module as keyof typeof moduleConfig];
        if (!config) return null;
        
        const IconComponent = config.icon;
        return (
          <div
            key={module}
            className="flex items-center justify-center w-6 h-6 bg-green-100 rounded-full"
            title={config.label}
          >
            <IconComponent className="h-3 w-3 text-green-600" />
          </div>
        );
      })}
    </div>
  );
};

export default ModuleIcons;