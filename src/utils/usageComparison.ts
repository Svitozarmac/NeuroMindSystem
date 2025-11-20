import type { Study } from '../types/study';

export interface UsageComparison {
  exceedsLimit: boolean;
  exceededFields: string[];
  exceededFieldsMap: Record<string, { actual: number; contracted: number; delta: number }>;
}

export const checkUsageExceedsLimit = (study: Study): UsageComparison => {
  const exceededFields: string[] = [];
  const exceededFieldsMap: Record<string, { actual: number; contracted: number; delta: number }> = {};
  
  // Helper to convert string/number to number
  const toNumber = (value: any): number => {
    if (value === null || value === undefined || value === '') return 0;
    if (typeof value === 'number') return value;
    const cleaned = String(value).replace(/[^0-9.-]/g, '');
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  };
  
  // Check each usage field against its contracted limit
  const actualPatients = toNumber(study.ACTUAL_NUMBER_OF_REEL_PATIENTS);
  const contractedPatients = toNumber(study.NUMBER_OF_PATIENTS);
  if (actualPatients > contractedPatients && contractedPatients > 0) {
    exceededFields.push('Patients');
    exceededFieldsMap['patients'] = { actual: actualPatients, contracted: contractedPatients, delta: actualPatients - contractedPatients };
  }
  
  const actualSites = toNumber(study.ACTUAL_NUMBER_OF_SITES);
  const contractedSites = toNumber(study.NUMBER_OF_SITES);
  if (actualSites > contractedSites && contractedSites > 0) {
    exceededFields.push('Sites');
    exceededFieldsMap['sites'] = { actual: actualSites, contracted: contractedSites, delta: actualSites - contractedSites };
  }
  
  const actualUsers = toNumber(study.ACTUAL_NUMBER_OF_USERS);
  const contractedUsers = toNumber(study.NUMBER_OF_USERS);
  if (actualUsers > contractedUsers && contractedUsers > 0) {
    exceededFields.push('Users');
    exceededFieldsMap['users'] = { actual: actualUsers, contracted: contractedUsers, delta: actualUsers - contractedUsers };
  }
  
  const actualDicom = toNumber(study.ACTUAL_NUMBER_OF_DICOM_IMAGES);
  const contractedDicom = toNumber(study.NUMBER_OF_DICOM_IMAGES);
  if (actualDicom > contractedDicom && contractedDicom > 0) {
    exceededFields.push('DICOM Images');
    exceededFieldsMap['dicom'] = { actual: actualDicom, contracted: contractedDicom, delta: actualDicom - contractedDicom };
  }
  
  const actualForms = toNumber(study.ACTUAL_NUMBER_OF_PAGES_FORMS);
  const contractedForms = toNumber(study.NUMBER_OF_FORM_PAGES);
  if (actualForms > contractedForms && contractedForms > 0) {
    exceededFields.push('Form Pages');
    exceededFieldsMap['forms'] = { actual: actualForms, contracted: contractedForms, delta: actualForms - contractedForms };
  }
  
  const actualEditChecks = toNumber(study.ACTUAL_NUMBER_OF_EDIT_CHECKS);
  const contractedEditChecks = toNumber(study.NUMBER_OF_EDIT_CHECKS);
  if (actualEditChecks > contractedEditChecks && contractedEditChecks > 0) {
    exceededFields.push('Edit Checks');
    exceededFieldsMap['editChecks'] = { actual: actualEditChecks, contracted: contractedEditChecks, delta: actualEditChecks - contractedEditChecks };
  }
  
  const actualEcrf = toNumber(study.ACTUAL_NUMBER_OF_ECRF_ITEMS);
  const contractedEcrf = toNumber(study.ASSUMPTION_OF_CRF_ITEMS);
  if (actualEcrf > contractedEcrf && contractedEcrf > 0) {
    exceededFields.push('eCRF Items');
    exceededFieldsMap['ecrf'] = { actual: actualEcrf, contracted: contractedEcrf, delta: actualEcrf - contractedEcrf };
  }
  
  const actualVisits = toNumber(study.ACTUAL_NUMBER_OF_VISITS);
  const contractedVisits = toNumber(study.NUMBER_OF_VISITS);
  if (actualVisits > contractedVisits && contractedVisits > 0) {
    exceededFields.push('Visits');
    exceededFieldsMap['visits'] = { actual: actualVisits, contracted: contractedVisits, delta: actualVisits - contractedVisits };
  }
  
  return {
    exceedsLimit: exceededFields.length > 0,
    exceededFields,
    exceededFieldsMap
  };
};

