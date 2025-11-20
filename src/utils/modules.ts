import type { ModuleInfo } from '../types/study';
import { 
  FileText, 
  ClipboardList, 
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

export const MODULE_MAPPING: ModuleInfo[] = [
  {
    key: 'USE_DICOM',
    label: 'DICOM Integration',
    icon: 'FileText',
    csvField: 'USE_DICOM'
  },
  {
    key: 'USE_EPRO',
    label: 'ePRO',
    icon: 'ClipboardList',
    csvField: 'USE_EPRO'
  },
  {
    key: 'USE_EDIARY',
    label: 'eDiary',
    icon: 'BookOpen',
    csvField: 'USE_EDIARY'
  },
  {
    key: 'USE_IRWS',
    label: 'IVRS',
    icon: 'Activity',
    csvField: 'USE_IRWS'
  },
  {
    key: 'USE_ECONSENT',
    label: 'eConsent',
    icon: 'FileCheck',
    csvField: 'USE_ECONSENT'
  },
  {
    key: 'USE_SUPPLY_MANAGEMENT',
    label: 'Supply Mgmt',
    icon: 'Package',
    csvField: 'USE_SUPPLY_MANAGEMENT'
  },
  {
    key: 'USE_SMS',
    label: 'SMS',
    icon: 'MessageSquare',
    csvField: 'USE_SMS'
  },
  {
    key: 'USE_VIDEO_CONFERENCING',
    label: 'Video Conf.',
    icon: 'Video',
    csvField: 'USE_VIDEO_CONFERENCING'
  },
  {
    key: 'USE_OFFLINE',
    label: 'Offline',
    icon: 'CloudOff',
    csvField: 'USE_OFFLINE'
  },
  {
    key: 'USE_WHODRUG',
    label: 'WHODrug',
    icon: 'Pill',
    csvField: 'USE_WHODRUG'
  },
  {
    key: 'USE_MEDDRA',
    label: 'MedDRA',
    icon: 'Database',
    csvField: 'USE_MEDDRA'
  },
  {
    key: 'USE_RYBBON_BHN_AWARDS',
    label: 'Rewards',
    icon: 'Gift',
    csvField: 'USE_RYBBON_BHN_AWARDS'
  }
];

export const getModuleIcon = (iconName: string) => {
  const iconMap: Record<string, any> = {
    FileText,
    ClipboardList,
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
  };
  return iconMap[iconName] || FileText;
};

export const isModuleEnabled = (value: string): boolean => {
  return value === '1' || value === 'true' || value === 'yes' || (value && value.trim() !== '') || false;
};
