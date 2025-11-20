import type { ChangeRecord } from '../pages/ChangesHistoryPage';

interface FilterState {
  [columnId: string]: {
    type: 'text' | 'date' | 'number' | 'module' | 'status';
    value: any;
  };
}

// Map ChangeRecord to Study-like structure for filtering
const changeRecordToStudyLike = (change: ChangeRecord): Record<string, any> => {
  return {
    ID: change.studyId,
    STUDY_NAME: change.studyName,
    CUSTOMER_NAME: change.customerName,
    fieldName: change.fieldName,
    previousValue: String(change.previousValue || ''),
    currentValue: String(change.currentValue || ''),
    timestamp: change.timestamp,
    // For date filtering on timestamp
    LAST_CONNECTION_DATE: change.timestamp,
  };
};

export const applyChangeRecordFilters = (
  changes: ChangeRecord[],
  filters: FilterState
): ChangeRecord[] => {
  return changes.filter(change => {
    const studyLike = changeRecordToStudyLike(change);
    
    return Object.entries(filters).every(([columnId, filter]) => {
      const { type, value } = filter;
      
      if (!value || (typeof value === 'object' && Object.values(value).every(v => !v))) {
        return true;
      }

      // Map column IDs from ChangeRecord to Study-like structure
      let mappedColumnId = columnId;
      if (columnId === 'studyId') mappedColumnId = 'ID';
      else if (columnId === 'studyName') mappedColumnId = 'STUDY_NAME';
      else if (columnId === 'customerName') mappedColumnId = 'CUSTOMER_NAME';
      else if (columnId === 'timestamp' || columnId === 'Changed') mappedColumnId = 'LAST_CONNECTION_DATE';
      else if (columnId === 'previousValue') mappedColumnId = 'previousValue';
      else if (columnId === 'currentValue') mappedColumnId = 'currentValue';
      else if (columnId === 'fieldName') mappedColumnId = 'fieldName';

      const fieldValue = studyLike[mappedColumnId] || studyLike[columnId];
      
      switch (type) {
        case 'text':
          if (value.search) {
            if (!fieldValue) return false;
            return String(fieldValue).toLowerCase().includes(value.search.toLowerCase());
          }
          return true;

        case 'date':
          if (!fieldValue) return false;
          try {
            const fieldDate = new Date(fieldValue as string);
            if (isNaN(fieldDate.getTime())) return false;
            
            if (value.from) {
              const fromDate = new Date(value.from);
              if (fieldDate < fromDate) return false;
            }
            
            if (value.to) {
              const toDate = new Date(value.to);
              toDate.setHours(23, 59, 59, 999);
              if (fieldDate > toDate) return false;
            }
            
            return true;
          } catch {
            return false;
          }

        default:
          return true;
      }
    });
  });
};

export const sortChangeRecords = (
  changes: ChangeRecord[],
  filters: FilterState
): ChangeRecord[] => {
  const sortableColumns = Object.entries(filters).filter(([_, filter]) => 
    filter.value?.sort
  );

  if (sortableColumns.length === 0) {
    return changes;
  }

  const [columnId, filter] = sortableColumns[0];
  const { sort } = filter.value;

  return [...changes].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (columnId) {
      case 'studyId':
        aValue = a.studyId;
        bValue = b.studyId;
        break;
      case 'studyName':
        aValue = a.studyName;
        bValue = b.studyName;
        break;
      case 'customerName':
        aValue = a.customerName;
        bValue = b.customerName;
        break;
      case 'fieldName':
        aValue = a.fieldName;
        bValue = b.fieldName;
        break;
      case 'previousValue':
        aValue = String(a.previousValue || '');
        bValue = String(b.previousValue || '');
        break;
      case 'currentValue':
        aValue = String(a.currentValue || '');
        bValue = String(b.currentValue || '');
        break;
      case 'timestamp':
      case 'Changed':
        aValue = new Date(a.timestamp);
        bValue = new Date(b.timestamp);
        break;
      default:
        return 0;
    }

    if (columnId === 'timestamp' || columnId === 'Changed') {
      const aDate = aValue instanceof Date ? aValue : new Date(aValue);
      const bDate = bValue instanceof Date ? bValue : new Date(bValue);
      
      if (isNaN(aDate.getTime()) && isNaN(bDate.getTime())) return 0;
      if (isNaN(aDate.getTime())) return 1;
      if (isNaN(bDate.getTime())) return -1;
      
      if (sort === 'asc') {
        return bDate.getTime() - aDate.getTime(); // Most recent first
      } else {
        return aDate.getTime() - bDate.getTime(); // Oldest first
      }
    } else {
      const aStr = String(aValue || '').toLowerCase();
      const bStr = String(bValue || '').toLowerCase();
      
      if (sort === 'asc') {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    }
  });
};


