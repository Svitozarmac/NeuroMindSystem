import { useState, useRef } from 'react';
import { X, Upload, AlertCircle, FileText } from 'lucide-react';
import Papa from 'papaparse';
import { useAppStateContext } from '../context/AppStateContext';
import { useDataSource } from '../context/DataSourceContext';
import type { Study } from '../types/study';

interface CSVUploadModalProps {
  onClose: () => void;
}

const CSVUploadModal = ({ onClose }: CSVUploadModalProps) => {
  const { updateStudies } = useAppStateContext();
  const { isCSVMode } = useDataSource();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleFileUpload = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a CSV file.');
      return;
    }

    setIsUploading(true);
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
        complete: (results: any) => {
        setIsUploading(false);
        
        if (results.errors.length > 0) {
          setError(`CSV parsing error: ${results.errors[0].message}`);
          return;
        }

        try {
          // Debug: Log CSV headers and first row
          console.log('CSV Headers:', results.meta.fields);
          console.log('First row sample:', results.data[0]);
          
          const studies = results.data.map((row: any) => {
            // Parse dates
            const parseDate = (dateStr: string) => {
              if (!dateStr) return null;
              const date = new Date(dateStr);
              return isNaN(date.getTime()) ? null : date.toISOString();
            };

            // Parse module flags
            const parseModuleFlag = (value: any, fieldName?: string) => {
              if (value === null || value === undefined) {
                return false;
              }
              
              if (typeof value === 'string') {
                const trimmed = value.trim().toLowerCase();
                const result = trimmed === '1' || trimmed === 'true' || trimmed === 'yes' || trimmed === 'y' || trimmed === 'on' || trimmed === 'x';
                // Debug logging for module flags
                if (fieldName && fieldName.startsWith('USE_')) {
                  console.log(`Parsing ${fieldName}: "${value}" -> "${trimmed}" -> ${result}`);
                }
                return result;
              }
              
              if (typeof value === 'number') {
                return value === 1;
              }
              
              return Boolean(value);
            };

            return {
              ID: row.ID || '',
              CUSTOMER_NAME: row.CUSTOMER_NAME || '',
              CUSTOMER_ID: row.CUSTOMER_ID || '',
              HUBSPOT_ID: row.HUBSPOT_ID || '',
              STUDY_NAME: row.STUDY_NAME || '',
              STUDY_ACRONYM: row.STUDY_ACRONYM || '',
              STUDY_DATABASE_NAME: row.STUDY_DATABASE_NAME || '',
              VERSION_NUMBER: row.VERSION_NUMBER || '',
              CONTRACT_STATUS: (row.CONTRACT_STATUS || 'Configuration') as any,
              COMMENTS: row.COMMENTS || '',
              STATUS: row.STATUS || '',
              PROJECT_START_DATE: parseDate(row.PROJECT_START_DATE || row.PLANNED_START_DATE),
              PROJECT_END_DATE: parseDate(row.PROJECT_END_DATE || row.PLANNED_END_DATE),
              DEV_PHASE_START_DATE: row.DEV_PHASE_START_DATE || '',
              TEST_PHASE_START_DATE: row.TEST_PHASE_START_DATE || '',
              PROD_PHASE_START_DATE: row.PROD_PHASE_START_DATE || '',
              CLOSE_DATE: row.CLOSE_DATE || '',
              ARCHIVING_DATE: row.ARCHIVING_DATE || '',
              WIPING_DATE: row.WIPING_DATE || '',
              LAST_CONNECTION_DATE: row.LAST_CONNECTION_DATE || '',
              FIRST_CONNECTION_DATE: row.FIRST_CONNECTION_DATE || '',
              PLANNED_START_DATE: row.PLANNED_START_DATE || '',
              PLANNED_END_DATE: row.PLANNED_END_DATE || '',
              EXECUTION_DATE: row.EXECUTION_DATE || '',
              ACTUAL_NUMBER_OF_REEL_PATIENTS: row.ACTUAL_NUMBER_OF_REEL_PATIENTS || '',
              ACTUAL_NUMBER_OF_TEST_PATIENTS: row.ACTUAL_NUMBER_OF_TEST_PATIENTS || '',
              ACTUAL_NUMBER_OF_SITES: row.ACTUAL_NUMBER_OF_SITES || '',
              ACTUAL_NUMBER_OF_USERS: row.ACTUAL_NUMBER_OF_USERS || '',
              ACTUAL_NUMBER_OF_DICOM_IMAGES: row.ACTUAL_NUMBER_OF_DICOM_IMAGES || '',
              ACTUAL_NUMBER_OF_PAGES_FORMS: row.ACTUAL_NUMBER_OF_PAGES_FORMS || '',
              ACTUAL_NUMBER_OF_EDIT_CHECKS: row.ACTUAL_NUMBER_OF_EDIT_CHECKS || '',
              ACTUAL_NUMBER_OF_ECRF_ITEMS: row.ACTUAL_NUMBER_OF_ECRF_ITEMS || '',
              ACTUAL_NUMBER_OF_DATAPOINTS: row.ACTUAL_NUMBER_OF_DATAPOINTS || '',
              ACTUAL_NUMBER_OF_VISITS: row.ACTUAL_NUMBER_OF_VISITS || '',
              // Actual module usage flags - these come from CSV
              ACTUAL_USE_OFFLINE: row.ACTUAL_USE_OFFLINE || '',
              ACTUAL_USE_DICOM: row.ACTUAL_USE_DICOM || '',
              ACTUAL_USE_VIDEO_CONFERENCING: row.ACTUAL_USE_VIDEO_CONFERENCING || '',
              ACTUAL_USE_WHODRUG: row.ACTUAL_USE_WHODRUG || '',
              ACTUAL_USE_MEDDRA: row.ACTUAL_USE_MEDDRA || '',
              ACTUAL_USE_EPRO: row.ACTUAL_USE_EPRO || '',
              ACTUAL_USE_EDIARY: row.ACTUAL_USE_EDIARY || '',
              ACTUAL_USE_ECONSENT: row.ACTUAL_USE_ECONSENT || '',
              ACTUAL_USE_IRWS: row.ACTUAL_USE_IRWS || '',
              ACTUAL_USE_SUPPLY_MANAGEMENT: row.ACTUAL_USE_SUPPLY_MANAGEMENT || '',
              ACTUAL_USE_SMS: row.ACTUAL_USE_SMS || '',
              ACTUAL_USE_RYBBON_BHN_AWARDS: row.ACTUAL_USE_RYBBON_BHN_AWARDS || '',
              STUDY_TYPE: row.STUDY_TYPE || '',
              DURATION_IN_MONTHS: row.DURATION_IN_MONTHS || '',
              PERFORMANCE_PERIOD_IN_MONTHS: row.PERFORMANCE_PERIOD_IN_MONTHS || '',
              NUMBER_OF_PATIENTS: row.NUMBER_OF_PATIENTS || '',
              NUMBER_OF_SITES: row.NUMBER_OF_SITES || '',
              NUMBER_OF_USERS: row.NUMBER_OF_USERS || '',
              NUMBER_OF_DICOM_IMAGES: row.NUMBER_OF_DICOM_IMAGES || '',
              NUMBER_OF_FORM_PAGES: row.NUMBER_OF_FORM_PAGES || '',
              NUMBER_OF_EDIT_CHECKS: row.NUMBER_OF_EDIT_CHECKS || '',
              ASSUMPTION_OF_CRF_ITEMS: row.ASSUMPTION_OF_CRF_ITEMS || '',
              NUMBER_OF_VISITS: row.NUMBER_OF_VISITS || '',
              // Contracted module flags - these come from CSV
              USE_OFFLINE: parseModuleFlag(row.USE_OFFLINE, 'USE_OFFLINE'),
              USE_DICOM: parseModuleFlag(row.USE_DICOM, 'USE_DICOM'),
              USE_VIDEO_CONFERENCING: parseModuleFlag(row.USE_VIDEO_CONFERENCING, 'USE_VIDEO_CONFERENCING'),
              USE_WHODRUG: parseModuleFlag(row.USE_WHODRUG, 'USE_WHODRUG'),
              USE_MEDDRA: parseModuleFlag(row.USE_MEDDRA, 'USE_MEDDRA'),
              USE_EPRO: parseModuleFlag(row.USE_EPRO, 'USE_EPRO'),
              USE_EDIARY: parseModuleFlag(row.USE_EDIARY, 'USE_EDIARY'),
              USE_ECONSENT: parseModuleFlag(row.USE_ECONSENT, 'USE_ECONSENT'),
              USE_IRWS: parseModuleFlag(row.USE_IRWS, 'USE_IRWS'),
              USE_SUPPLY_MANAGEMENT: parseModuleFlag(row.USE_SUPPLY_MANAGEMENT, 'USE_SUPPLY_MANAGEMENT'),
              USE_SMS: parseModuleFlag(row.USE_SMS, 'USE_SMS'),
              USE_RYBBON_BHN_AWARDS: parseModuleFlag(row.USE_RYBBON_BHN_AWARDS, 'USE_RYBBON_BHN_AWARDS'),
              AUTO_RENEWAL: row.AUTO_RENEWAL || '',
              PERIOD_OF_AUTO_RENEWAL_IN_MONTHS: row.PERIOD_OF_AUTO_RENEWAL_IN_MONTHS || '',
              CPI_INFLATION_ADJUSTMENT: row.CPI_INFLATION_ADJUSTMENT || '',
            } as Study;
          });

          updateStudies(studies);
          onClose();
        } catch (err) {
          setError('Error processing CSV data. Please check the file format.');
        }
      },
      error: (error: any) => {
        setIsUploading(false);
        setError(`Failed to parse CSV: ${error.message}`);
      }
    });
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  // Don't show modal if not in CSV mode
  if (!isCSVMode) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Upload CSV File</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Data Source Info */}
        <div className="mb-4 p-3 bg-blue-50 rounded-md">
          <div className="flex items-center">
            <FileText className="h-4 w-4 text-blue-600 mr-2" />
            <p className="text-sm text-blue-800">
              <strong>CSV Mode:</strong> Data will be saved locally and can be edited
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          {isUploading ? (
            <div className="text-gray-600">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p>Processing CSV file...</p>
            </div>
          ) : (
            <div>
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-2">
                Drag and drop your CSV file here, or
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                browse to select
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-gray-500">
          <p>Expected columns: ID, CUSTOMER_NAME, STUDY_NAME, CONTRACT_STATUS, and module flags (USE_*)</p>
        </div>
      </div>
    </div>
  );
};

export default CSVUploadModal;