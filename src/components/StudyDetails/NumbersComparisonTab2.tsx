import type { Study } from '../../types/study';
import { 
  Users, 
  MapPin, 
  UserCheck, 
  Image, 
  FileText, 
  CheckCircle, 
  Database, 
  Calendar 
} from 'lucide-react';

interface NumbersComparisonTabProps {
  study: Study;
}

type Pair = {
  label: string;
  icon: any;
  contractedKey: keyof Study;
  actualKey: keyof Study;
};

const pairs: Pair[] = [
  { label: 'Patients (Real)', icon: Users, contractedKey: 'NUMBER_OF_PATIENTS', actualKey: 'ACTUAL_NUMBER_OF_REEL_PATIENTS' },
  { label: 'Sites', icon: MapPin, contractedKey: 'NUMBER_OF_SITES', actualKey: 'ACTUAL_NUMBER_OF_SITES' },
  { label: 'Users', icon: UserCheck, contractedKey: 'NUMBER_OF_USERS', actualKey: 'ACTUAL_NUMBER_OF_USERS' },
  { label: 'DICOM Images', icon: Image, contractedKey: 'NUMBER_OF_DICOM_IMAGES', actualKey: 'ACTUAL_NUMBER_OF_DICOM_IMAGES' },
  { label: 'Form Pages', icon: FileText, contractedKey: 'NUMBER_OF_FORM_PAGES', actualKey: 'ACTUAL_NUMBER_OF_PAGES_FORMS' },
  { label: 'Edit Checks', icon: CheckCircle, contractedKey: 'NUMBER_OF_EDIT_CHECKS', actualKey: 'ACTUAL_NUMBER_OF_EDIT_CHECKS' },
  { label: 'eCRF Items', icon: Database, contractedKey: 'ASSUMPTION_OF_CRF_ITEMS', actualKey: 'ACTUAL_NUMBER_OF_ECRF_ITEMS' },
  { label: 'Visits', icon: Calendar, contractedKey: 'NUMBER_OF_VISITS', actualKey: 'ACTUAL_NUMBER_OF_VISITS' },
];

const toNumber = (value: unknown): number => {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  const cleaned = String(value).replace(/[^0-9.-]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
};

const NumbersComparisonTab = ({ study }: NumbersComparisonTabProps) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Contracted vs Actual Numbers
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Contracted vs actual usage. Red = overage, Green = within limit.
        </p>
        
        <div className="space-y-3">
          {pairs.map(({ label, icon: IconComponent, contractedKey, actualKey }) => {
            const contractedRaw = study[contractedKey];
            const actualRaw = study[actualKey];
            const contracted = toNumber(contractedRaw);
            const actual = toNumber(actualRaw);
            const hasOverage = actual > contracted && contracted > 0;
            const overage = hasOverage ? actual - contracted : 0;

            return (
              <div
                key={String(actualKey)}
                className={`p-3 rounded-lg border ${
                  hasOverage 
                    ? 'bg-red-50 border-red-200' 
                    : 'bg-green-50 border-green-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <IconComponent className={`h-4 w-4 mr-2 ${
                      hasOverage ? 'text-red-600' : 'text-green-600'
                    }`} />
                    <span className={`text-sm font-medium mr-2 ${
                      hasOverage ? 'text-red-900' : 'text-green-900'
                    }`}>
                      {label}
                    </span>
                    <span className={`text-sm font-semibold ${
                      hasOverage ? 'text-red-700' : 'text-green-700'
                    }`}>
                      {contracted}/{actual}
                    </span>
                  </div>
                  
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    hasOverage 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {hasOverage ? `+${overage}` : 'OK'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default NumbersComparisonTab;
