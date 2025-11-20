import * as XLSX from 'xlsx';
import type { Study } from '../types/study';

interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
}

// Field mapping for all Study fields with human-readable labels
const FIELD_LABELS: Record<keyof Study, string> = {
  // Core identification fields
  ID: 'Study ID',
  CUSTOMER_NAME: 'Customer Name',
  CUSTOMER_ID: 'Customer ID',
  HUBSPOT_ID: 'HubSpot ID',
  STUDY_NAME: 'Study Name',
  STUDY_ACRONYM: 'Study Acronym',
  STUDY_DATABASE_NAME: 'Study Database Name',
  VERSION_NUMBER: 'Version Number',
  CONTRACT_STATUS: 'Contract Status',
  COMMENTS: 'Comments',
  STATUS: 'Status',
  
  // Project dates
  PROJECT_START_DATE: 'Project Start Date',
  PROJECT_END_DATE: 'Project End Date',
  
  // Date fields
  DEV_PHASE_START_DATE: 'Dev Phase Start Date',
  TEST_PHASE_START_DATE: 'Test Phase Start Date',
  PROD_PHASE_START_DATE: 'Prod Phase Start Date',
  CLOSE_DATE: 'Close Date',
  ARCHIVING_DATE: 'Archiving Date',
  WIPING_DATE: 'Wiping Date',
  LAST_CONNECTION_DATE: 'Last Connection Date',
  FIRST_CONNECTION_DATE: 'First Connection Date',
  PLANNED_START_DATE: 'Planned Start Date',
  PLANNED_END_DATE: 'Planned End Date',
  EXECUTION_DATE: 'Execution Date',
  
  // Actual usage numbers
  ACTUAL_NUMBER_OF_REEL_PATIENTS: 'Actual Number of Reel Patients',
  ACTUAL_NUMBER_OF_TEST_PATIENTS: 'Actual Number of Test Patients',
  ACTUAL_NUMBER_OF_SITES: 'Actual Number of Sites',
  ACTUAL_NUMBER_OF_USERS: 'Actual Number of Users',
  ACTUAL_NUMBER_OF_DICOM_IMAGES: 'Actual Number of DICOM Images',
  ACTUAL_NUMBER_OF_PAGES_FORMS: 'Actual Number of Pages Forms',
  ACTUAL_NUMBER_OF_EDIT_CHECKS: 'Actual Number of Edit Checks',
  ACTUAL_NUMBER_OF_ECRF_ITEMS: 'Actual Number of ECRF Items',
  ACTUAL_NUMBER_OF_DATAPOINTS: 'Actual Number of Datapoints',
  ACTUAL_NUMBER_OF_VISITS: 'Actual Number of Visits',
  
  // Actual module usage flags
  ACTUAL_USE_OFFLINE: 'Actual Use Offline',
  ACTUAL_USE_DICOM: 'Actual Use DICOM',
  ACTUAL_USE_VIDEO_CONFERENCING: 'Actual Use Video Conferencing',
  ACTUAL_USE_WHODRUG: 'Actual Use WHODrug',
  ACTUAL_USE_MEDDRA: 'Actual Use MedDRA',
  ACTUAL_USE_EPRO: 'Actual Use ePRO',
  ACTUAL_USE_EDIARY: 'Actual Use eDiary',
  ACTUAL_USE_ECONSENT: 'Actual Use eConsent',
  ACTUAL_USE_IRWS: 'Actual Use IVRS',
  ACTUAL_USE_SUPPLY_MANAGEMENT: 'Actual Use Supply Management',
  ACTUAL_USE_SMS: 'Actual Use SMS',
  ACTUAL_USE_RYBBON_BHN_AWARDS: 'Actual Use Rewards',
  
  // Study configuration
  STUDY_TYPE: 'Study Type',
  DURATION_IN_MONTHS: 'Duration in Months',
  PERFORMANCE_PERIOD_IN_MONTHS: 'Performance Period in Months',
  NUMBER_OF_PATIENTS: 'Number of Patients',
  NUMBER_OF_SITES: 'Number of Sites',
  NUMBER_OF_USERS: 'Number of Users',
  NUMBER_OF_DICOM_IMAGES: 'Number of DICOM Images',
  NUMBER_OF_FORM_PAGES: 'Number of Form Pages',
  NUMBER_OF_EDIT_CHECKS: 'Number of Edit Checks',
  ASSUMPTION_OF_CRF_ITEMS: 'Assumption of CRF Items',
  NUMBER_OF_VISITS: 'Number of Visits',
  
  // Contracted module flags
  USE_OFFLINE: 'Use Offline',
  USE_DICOM: 'Use DICOM',
  USE_VIDEO_CONFERENCING: 'Use Video Conferencing',
  USE_WHODRUG: 'Use WHODrug',
  USE_MEDDRA: 'Use MedDRA',
  USE_EPRO: 'Use ePRO',
  USE_EDIARY: 'Use eDiary',
  USE_ECONSENT: 'Use eConsent',
  USE_IRWS: 'Use IVRS',
  USE_SUPPLY_MANAGEMENT: 'Use Supply Management',
  USE_SMS: 'Use SMS',
  USE_RYBBON_BHN_AWARDS: 'Use Rewards',
  
  // Contract terms
  AUTO_RENEWAL: 'Auto Renewal',
  PERIOD_OF_AUTO_RENEWAL_IN_MONTHS: 'Period of Auto Renewal (Months)',
  CPI_INFLATION_ADJUSTMENT: 'CPI Inflation Adjustment',
  
  // Change tracking fields (optional)
  last_modified: 'Last Modified',
  modified_fields: 'Modified Fields',
  previous_values: 'Previous Values',
  
  // Deletion tracking fields (optional)
  isDeleted: 'Is Deleted',
  deletedAt: 'Deleted At',
};

// Define the order of fields for export
const FIELD_ORDER: (keyof Study)[] = [
  // Core identification
  'ID',
  'STUDY_NAME',
  'STUDY_ACRONYM',
  'CUSTOMER_NAME',
  'CUSTOMER_ID',
  'HUBSPOT_ID',
  'STUDY_DATABASE_NAME',
  'VERSION_NUMBER',
  'CONTRACT_STATUS',
  'STATUS',
  'COMMENTS',
  
  // Project dates
  'PROJECT_START_DATE',
  'PROJECT_END_DATE',
  
  // Phase dates
  'DEV_PHASE_START_DATE',
  'TEST_PHASE_START_DATE',
  'PROD_PHASE_START_DATE',
  'CLOSE_DATE',
  'ARCHIVING_DATE',
  'WIPING_DATE',
  'LAST_CONNECTION_DATE',
  'FIRST_CONNECTION_DATE',
  'PLANNED_START_DATE',
  'PLANNED_END_DATE',
  'EXECUTION_DATE',
  
  // Study configuration
  'STUDY_TYPE',
  'DURATION_IN_MONTHS',
  'PERFORMANCE_PERIOD_IN_MONTHS',
  'NUMBER_OF_PATIENTS',
  'NUMBER_OF_SITES',
  'NUMBER_OF_USERS',
  'NUMBER_OF_DICOM_IMAGES',
  'NUMBER_OF_FORM_PAGES',
  'NUMBER_OF_EDIT_CHECKS',
  'ASSUMPTION_OF_CRF_ITEMS',
  'NUMBER_OF_VISITS',
  
  // Contracted modules
  'USE_OFFLINE',
  'USE_DICOM',
  'USE_VIDEO_CONFERENCING',
  'USE_WHODRUG',
  'USE_MEDDRA',
  'USE_EPRO',
  'USE_EDIARY',
  'USE_ECONSENT',
  'USE_IRWS',
  'USE_SUPPLY_MANAGEMENT',
  'USE_SMS',
  'USE_RYBBON_BHN_AWARDS',
  
  // Actual usage numbers
  'ACTUAL_NUMBER_OF_REEL_PATIENTS',
  'ACTUAL_NUMBER_OF_TEST_PATIENTS',
  'ACTUAL_NUMBER_OF_SITES',
  'ACTUAL_NUMBER_OF_USERS',
  'ACTUAL_NUMBER_OF_DICOM_IMAGES',
  'ACTUAL_NUMBER_OF_PAGES_FORMS',
  'ACTUAL_NUMBER_OF_EDIT_CHECKS',
  'ACTUAL_NUMBER_OF_ECRF_ITEMS',
  'ACTUAL_NUMBER_OF_DATAPOINTS',
  'ACTUAL_NUMBER_OF_VISITS',
  
  // Actual modules
  'ACTUAL_USE_OFFLINE',
  'ACTUAL_USE_DICOM',
  'ACTUAL_USE_VIDEO_CONFERENCING',
  'ACTUAL_USE_WHODRUG',
  'ACTUAL_USE_MEDDRA',
  'ACTUAL_USE_EPRO',
  'ACTUAL_USE_EDIARY',
  'ACTUAL_USE_ECONSENT',
  'ACTUAL_USE_IRWS',
  'ACTUAL_USE_SUPPLY_MANAGEMENT',
  'ACTUAL_USE_SMS',
  'ACTUAL_USE_RYBBON_BHN_AWARDS',
  
  // Contract terms
  'AUTO_RENEWAL',
  'PERIOD_OF_AUTO_RENEWAL_IN_MONTHS',
  'CPI_INFLATION_ADJUSTMENT',
  
  // Deletion tracking
  'isDeleted',
  'deletedAt',
];

// Fields to exclude from export
const EXCLUDED_FIELDS: (keyof Study)[] = [
  'last_modified',
  'modified_fields',
  'previous_values',
];

/**
 * Export selected studies to Excel file with all fields
 * @param studies - Array of studies to export
 * @param _columns - Column configuration (not used, but kept for compatibility)
 * @param filename - Optional filename (default: 'studies_export.xlsx')
 */
export const exportStudiesToExcel = (
  studies: Study[],
  _columns: ColumnConfig[],
  filename: string = `studies_export_${new Date().toISOString().split('T')[0]}.xlsx`
): void => {
  if (studies.length === 0) {
    alert('No studies selected for export');
    return;
  }

  // Prepare data for Excel - export all fields in defined order, excluding change tracking fields
  const worksheetData: any[] = [];

  // Filter out excluded fields
  const fieldsToExport = FIELD_ORDER.filter(field => !EXCLUDED_FIELDS.includes(field));

  // Add header row
  const headers: string[] = fieldsToExport.map(field => FIELD_LABELS[field] || field);
  worksheetData.push(headers);

  // Add data rows
  studies.forEach(study => {
    const row: any[] = fieldsToExport.map(field => {
      const value = study[field];
      
      // Handle different data types
      if (value === null || value === undefined) {
        return '';
      }
      
      // Handle boolean values
      if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
      }
      
      // Handle objects (shouldn't happen for non-excluded fields, but just in case)
      if (typeof value === 'object' && !Array.isArray(value)) {
        return JSON.stringify(value);
      }
      
      // Handle dates - format them nicely
      if (field.includes('DATE') || field.includes('_DATE') || field === 'deletedAt') {
        if (value && value.toString().trim() !== '') {
          try {
            const date = new Date(value as string);
            if (!isNaN(date.getTime())) {
              return date.toLocaleDateString('en-GB', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              });
            }
          } catch {
            // If date parsing fails, return as string
          }
        }
      }
      
      return String(value);
    });
    worksheetData.push(row);
  });

  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // Set column widths (auto-width based on content)
  const maxWidths: number[] = headers.map((header, colIndex) => {
    const headerLength = header.length;
    const maxDataLength = Math.max(
      ...worksheetData.slice(1).map(row => {
        const cellValue = row[colIndex];
        return cellValue ? String(cellValue).length : 0;
      })
    );
    return Math.max(headerLength, maxDataLength, 10) + 2; // Add padding
  });
  
  worksheet['!cols'] = maxWidths.map(width => ({ wch: width }));

  // Style header row (bold)
  const headerRange = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    if (!worksheet[cellAddress]) continue;
    worksheet[cellAddress].s = {
      font: { bold: true },
      fill: { fgColor: { rgb: 'E0E0E0' } },
      alignment: { horizontal: 'center', vertical: 'center' }
    };
  }

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Studies');

  // Write file and trigger download
  XLSX.writeFile(workbook, filename);
};

