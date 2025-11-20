export type StudyStatus = 'Live' | 'Configuration' | 'On-hold' | 'Closed' | 'Deleted';

export interface Study {
  // Core identification fields
  ID: string;
  CUSTOMER_NAME: string;
  CUSTOMER_ID: string;
  HUBSPOT_ID: string;
  STUDY_NAME: string;
  STUDY_ACRONYM: string;
  STUDY_DATABASE_NAME: string;
  VERSION_NUMBER: string;
  CONTRACT_STATUS: StudyStatus;
  COMMENTS: string;
  STATUS: string;
  
  // Project dates
  PROJECT_START_DATE: string | null;
  PROJECT_END_DATE: string | null;
  
  // Date fields
  DEV_PHASE_START_DATE: string;
  TEST_PHASE_START_DATE: string;
  PROD_PHASE_START_DATE: string;
  CLOSE_DATE: string;
  ARCHIVING_DATE: string;
  WIPING_DATE: string;
  LAST_CONNECTION_DATE: string;
  FIRST_CONNECTION_DATE: string;
  PLANNED_START_DATE: string;
  PLANNED_END_DATE: string;
  EXECUTION_DATE: string;
  
  // Actual usage numbers
  ACTUAL_NUMBER_OF_REEL_PATIENTS: string;
  ACTUAL_NUMBER_OF_TEST_PATIENTS: string;
  ACTUAL_NUMBER_OF_SITES: string;
  ACTUAL_NUMBER_OF_USERS: string;
  ACTUAL_NUMBER_OF_DICOM_IMAGES: string;
  ACTUAL_NUMBER_OF_PAGES_FORMS: string;
  ACTUAL_NUMBER_OF_EDIT_CHECKS: string;
  ACTUAL_NUMBER_OF_ECRF_ITEMS: string;
  ACTUAL_NUMBER_OF_DATAPOINTS: string;
  ACTUAL_NUMBER_OF_VISITS: string;
  
  // Actual module usage flags
  ACTUAL_USE_OFFLINE: string;
  ACTUAL_USE_DICOM: string;
  ACTUAL_USE_VIDEO_CONFERENCING: string;
  ACTUAL_USE_WHODRUG: string;
  ACTUAL_USE_MEDDRA: string;
  ACTUAL_USE_EPRO: string;
  ACTUAL_USE_EDIARY: string;
  ACTUAL_USE_ECONSENT: string;
  ACTUAL_USE_IRWS: string;
  ACTUAL_USE_SUPPLY_MANAGEMENT: string;
  ACTUAL_USE_SMS: string;
  ACTUAL_USE_RYBBON_BHN_AWARDS: string;
  
  // Study configuration
  STUDY_TYPE: string;
  DURATION_IN_MONTHS: string;
  PERFORMANCE_PERIOD_IN_MONTHS: string;
  NUMBER_OF_PATIENTS: string;
  NUMBER_OF_SITES: string;
  NUMBER_OF_USERS: string;
  NUMBER_OF_DICOM_IMAGES: string;
  NUMBER_OF_FORM_PAGES: string;
  NUMBER_OF_EDIT_CHECKS: string;
  ASSUMPTION_OF_CRF_ITEMS: string;
  NUMBER_OF_VISITS: string;
  
  // Contracted module flags
  USE_OFFLINE: boolean;
  USE_DICOM: boolean;
  USE_VIDEO_CONFERENCING: boolean;
  USE_WHODRUG: boolean;
  USE_MEDDRA: boolean;
  USE_EPRO: boolean;
  USE_EDIARY: boolean;
  USE_ECONSENT: boolean;
  USE_IRWS: boolean;
  USE_SUPPLY_MANAGEMENT: boolean;
  USE_SMS: boolean;
  USE_RYBBON_BHN_AWARDS: boolean;
  
  // Contract terms
  AUTO_RENEWAL: string;
  PERIOD_OF_AUTO_RENEWAL_IN_MONTHS: string;
  CPI_INFLATION_ADJUSTMENT: string;
  
  // Change tracking fields
  last_modified?: string;
  modified_fields?: Record<string, string>; // field_name -> timestamp
  previous_values?: Record<string, any>; // field_name -> previous_value
  
  // Deletion tracking fields
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface ModuleInfo {
  key: string;
  label: string;
  icon: string;
  csvField: keyof Study;
}

export interface StudyStatusCounts {
  [status: string]: number;
  total: number;
}

export interface AppState {
  studies: Study[];
  lastUpdated: string | null;
  actualUsage: Record<string, string[]>;
  studyComments: Record<string, string>;
  dataSource: 'database' | 'csv';
  isReadOnly: boolean;
}
