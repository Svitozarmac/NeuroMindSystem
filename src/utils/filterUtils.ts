import type { Study } from '../types/study';
import { checkUsageExceedsLimit } from './usageComparison';

interface FilterState {
  [columnId: string]: {
    type: 'text' | 'date' | 'number' | 'module' | 'status';
    value: any;
  };
}

// Helper to check if actual module is used but contracted module is not
function hasModuleDifference(study: Study, moduleName: string): boolean {
  const moduleMap: Record<string, { contracted: keyof Study; actual: keyof Study }> = {
    'DICOM': { contracted: 'USE_DICOM', actual: 'ACTUAL_USE_DICOM' },
    'ePRO': { contracted: 'USE_EPRO', actual: 'ACTUAL_USE_EPRO' },
    'eDiary': { contracted: 'USE_EDIARY', actual: 'ACTUAL_USE_EDIARY' },
    'IVRS': { contracted: 'USE_IRWS', actual: 'ACTUAL_USE_IRWS' },
    'eConsent': { contracted: 'USE_ECONSENT', actual: 'ACTUAL_USE_ECONSENT' },
    'Supply Management': { contracted: 'USE_SUPPLY_MANAGEMENT', actual: 'ACTUAL_USE_SUPPLY_MANAGEMENT' },
    'SMS': { contracted: 'USE_SMS', actual: 'ACTUAL_USE_SMS' },
    'Video Conferencing': { contracted: 'USE_VIDEO_CONFERENCING', actual: 'ACTUAL_USE_VIDEO_CONFERENCING' },
    'Offline': { contracted: 'USE_OFFLINE', actual: 'ACTUAL_USE_OFFLINE' },
    'WHODrug': { contracted: 'USE_WHODRUG', actual: 'ACTUAL_USE_WHODRUG' },
    'MedDRA': { contracted: 'USE_MEDDRA', actual: 'ACTUAL_USE_MEDDRA' },
    'Rewards': { contracted: 'USE_RYBBON_BHN_AWARDS', actual: 'ACTUAL_USE_RYBBON_BHN_AWARDS' }
  };
  
  const mapping = moduleMap[moduleName];
  if (!mapping) return false;
  
  const contracted = study[mapping.contracted];
  const actual = study[mapping.actual];
  
  // Check if actual is true but contracted is false
  const actualBool = actual === true || actual === 'true' || actual === 'TRUE' || actual === '1';
  const contractedBool = contracted === true || contracted === 'true' || contracted === 'TRUE' || contracted === '1';
  
  return actualBool && !contractedBool;
}

export const applyFilters = (studies: Study[], filters: FilterState): Study[] => {
  return studies.filter(study => {
    return Object.entries(filters).every(([columnId, filter]) => {
      const { type, value } = filter;
      
      // Handle exceeded limits filter
      if (columnId === '_exceededLimits') {
        const category = value.category || 'both';
        const specificField = value.specificField;
        const comparison = checkUsageExceedsLimit(study);
        
        let usageExceeded = false;
        let moduleExceeded = false;
        
        // Check usage exceeded
        if (category === 'usage' || category === 'both') {
          if (specificField) {
            const fieldMap: Record<string, string> = {
              'patients': 'patients',
              'sites': 'sites',
              'users': 'users',
              'dicom': 'dicom',
              'forms': 'forms',
              'editChecks': 'editChecks',
              'ecrf': 'ecrf',
              'visits': 'visits'
            };
            const fieldKey = fieldMap[specificField.toLowerCase()];
            usageExceeded = fieldKey ? !!comparison.exceededFieldsMap[fieldKey] : false;
          } else {
            usageExceeded = comparison.exceedsLimit;
          }
        }
        
        // Check module differences (actual module used but not contracted)
        if (category === 'modules' || category === 'both') {
          if (specificField) {
            // Check specific module
            moduleExceeded = hasModuleDifference(study, specificField);
          } else {
            // Check any module difference
            const modules = ['DICOM', 'ePRO', 'eDiary', 'IVRS', 'eConsent', 'Supply Management', 'SMS', 'Video Conferencing', 'Offline', 'WHODrug', 'MedDRA', 'Rewards'];
            moduleExceeded = modules.some(module => hasModuleDifference(study, module));
          }
        }
        
        // For 'both', return true if EITHER usage OR modules are exceeded
        // For 'usage' or 'modules', return true only if that specific category is exceeded
        if (category === 'both') {
          return usageExceeded || moduleExceeded;
        } else if (category === 'usage') {
          return usageExceeded;
        } else if (category === 'modules') {
          return moduleExceeded;
        }
        
        return false;
      }
      
      if (!value || (Array.isArray(value) && value.length === 0)) {
        return true;
      }

      switch (type) {
        case 'text':
          // Handle isEmpty filter for null/empty values
          if (value.isEmpty !== undefined) {
            const searchValue = study[columnId as keyof Study];
            const isEmpty = !searchValue || searchValue.toString().trim() === '';
            return value.isEmpty === isEmpty;
          }
          
          if (value.search) {
            const searchValue = study[columnId as keyof Study];
            if (!searchValue) return false;
            
            // Support exact match if specified
            if (value.exact) {
              return searchValue.toString() === value.search;
            }
            
            // Default: contains match (case-insensitive)
            return searchValue.toString().toLowerCase().includes(value.search.toLowerCase());
          }
          return true;

        case 'date':
          const dateValue = study[columnId as keyof Study];
          
          // Handle isEmpty filter for null/empty dates
          if (value.isEmpty !== undefined) {
            const isEmpty = !dateValue || dateValue.toString().trim() === '';
            return value.isEmpty === isEmpty;
          }
          
          if (!dateValue) return false;
          
          try {
            const date = new Date(dateValue as string);
            if (isNaN(date.getTime())) return false;
            
            if (value.from) {
              const fromDate = new Date(value.from);
              if (date < fromDate) return false;
            }
            
            if (value.to) {
              const toDate = new Date(value.to);
              if (date > toDate) return false;
            }
            
            return true;
          } catch {
            return false;
          }

        case 'number':
          const numValue = study[columnId as keyof Study];
          
          // Handle isEmpty filter for null/empty numbers
          if (value.isEmpty !== undefined) {
            const isEmpty = !numValue || numValue === null || numValue === undefined || numValue === '' || Number(numValue) === 0;
            return value.isEmpty === isEmpty;
          }
          
          if (!numValue) return false;
          
          const num = Number(numValue);
          if (isNaN(num)) return false;
          
          if (value.from !== '' && value.from !== null && value.from !== undefined) {
            if (num < value.from) return false;
          }
          
          if (value.to !== '' && value.to !== null && value.to !== undefined) {
            if (num > value.to) return false;
          }
          
          return true;

        case 'status':
          if (Array.isArray(value) && value.length > 0) {
            return value.includes(study[columnId as keyof Study]);
          }
          return true;

        case 'module':
          if (Array.isArray(value) && value.length > 0) {
            if (columnId === 'modules') {
              // Check contracted modules
              const contractedModules: string[] = [];
              if (study.USE_DICOM) contractedModules.push('DICOM');
              if (study.USE_EPRO) contractedModules.push('ePRO');
              if (study.USE_EDIARY) contractedModules.push('eDiary');
              if (study.USE_IRWS) contractedModules.push('IVRS');
              if (study.USE_ECONSENT) contractedModules.push('eConsent');
              if (study.USE_SUPPLY_MANAGEMENT) contractedModules.push('Supply Management');
              if (study.USE_SMS) contractedModules.push('SMS');
              if (study.USE_VIDEO_CONFERENCING) contractedModules.push('Video Conferencing');
              if (study.USE_OFFLINE) contractedModules.push('Offline');
              if (study.USE_WHODRUG) contractedModules.push('WHODrug');
              if (study.USE_MEDDRA) contractedModules.push('MedDRA');
              if (study.USE_RYBBON_BHN_AWARDS) contractedModules.push('Rewards');
              
              return value.some((module: string) => contractedModules.includes(module));
            } else if (columnId === 'actualModules') {
              // Check actual modules from CSV
              const actualModules: string[] = [];
              if (study.ACTUAL_USE_OFFLINE) actualModules.push('Offline');
              if (study.ACTUAL_USE_DICOM) actualModules.push('DICOM');
              if (study.ACTUAL_USE_EPRO) actualModules.push('ePRO');
              if (study.ACTUAL_USE_EDIARY) actualModules.push('eDiary');
              if (study.ACTUAL_USE_IRWS) actualModules.push('IVRS');
              if (study.ACTUAL_USE_ECONSENT) actualModules.push('eConsent');
              if (study.ACTUAL_USE_SUPPLY_MANAGEMENT) actualModules.push('Supply Management');
              if (study.ACTUAL_USE_SMS) actualModules.push('SMS');
              if (study.ACTUAL_USE_VIDEO_CONFERENCING) actualModules.push('Video Conferencing');
              if (study.ACTUAL_USE_WHODRUG) actualModules.push('WHODrug');
              if (study.ACTUAL_USE_MEDDRA) actualModules.push('MedDRA');
              if (study.ACTUAL_USE_RYBBON_BHN_AWARDS) actualModules.push('Rewards');
              
              return value.some((module: string) => actualModules.includes(module));
            }
          }
          return true;

        default:
          return true;
      }
    });
  });
};

export const sortStudies = (studies: Study[], filters: FilterState): Study[] => {
  const sortableColumns = Object.entries(filters).filter(([_, filter]) => 
    filter.value?.sort && (filter.type === 'text' || filter.type === 'date' || filter.type === 'number')
  );

  if (sortableColumns.length === 0) {
    return studies;
  }

  // Use the first sortable column for sorting
  const [columnId, filter] = sortableColumns[0];
  const { sort } = filter.value;

  return [...studies].sort((a, b) => {
    const aValue = a[columnId as keyof Study];
    const bValue = b[columnId as keyof Study];

    // Handle empty values - put them last
    if (!aValue && !bValue) return 0;
    if (!aValue) return 1;
    if (!bValue) return -1;

    if (filter.type === 'text') {
      const aStr = String(aValue).toLowerCase();
      const bStr = String(bValue).toLowerCase();
      
      // A-Z: alphabetical order, Z-A: reverse alphabetical order
      if (sort === 'asc') {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    } else if (filter.type === 'date') {
      const aDate = new Date(aValue as string);
      const bDate = new Date(bValue as string);
      
      if (isNaN(aDate.getTime()) && isNaN(bDate.getTime())) return 0;
      if (isNaN(aDate.getTime())) return 1;
      if (isNaN(bDate.getTime())) return -1;
      
      // A-Z: most recent to oldest, Z-A: oldest to most recent
      if (sort === 'asc') {
        return bDate.getTime() - aDate.getTime(); // Most recent first
      } else {
        return aDate.getTime() - bDate.getTime(); // Oldest first
      }
    } else if (filter.type === 'number') {
      const aNum = Number(aValue);
      const bNum = Number(bValue);
      
      if (isNaN(aNum) && isNaN(bNum)) return 0;
      if (isNaN(aNum)) return 1;
      if (isNaN(bNum)) return -1;
      
      // A-Z: highest to lowest, Z-A: lowest to highest
      if (sort === 'asc') {
        return bNum - aNum; // Highest first
      } else {
        return aNum - bNum; // Lowest first
      }
    }

    return 0;
  });
};


