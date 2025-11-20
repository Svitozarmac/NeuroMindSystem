import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import { ChevronDown, ChevronUp, Filter, SortAsc, SortDesc, X } from 'lucide-react';
import type { Study } from '../../types/study';

interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
}

interface FilterState {
  [columnId: string]: {
    type: 'text' | 'date' | 'number' | 'module' | 'status';
    value: any;
  };
}

interface FilterableColumnHeaderProps {
  column: ColumnConfig;
  studies: Study[];
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  showUsageComparison?: boolean;
  headerStyle?: CSSProperties;
  headerClassName?: string;
  usePortal?: boolean;
}

const FilterableColumnHeader = ({ column, studies, filters, onFiltersChange, showUsageComparison = false, headerStyle, headerClassName = '', usePortal = false }: FilterableColumnHeaderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const headerCellRef = useRef<HTMLTableCellElement>(null);
  const [portalStyles, setPortalStyles] = useState<CSSProperties>({});
  const canUseDOM = typeof window !== 'undefined' && typeof document !== 'undefined';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!usePortal || !isOpen || !canUseDOM) {
      return;
    }

    const updatePosition = () => {
      if (!headerCellRef.current) {
        return;
      }

      const rect = headerCellRef.current.getBoundingClientRect();
      const minWidth = 320;
      const width = Math.max(rect.width, minWidth);
      let left = rect.left;
      const viewportWidth = window.innerWidth;
      const padding = 16;

      if (left + width + padding > viewportWidth) {
        left = Math.max(padding, viewportWidth - width - padding);
      }

      setPortalStyles({
        position: 'fixed',
        top: rect.bottom + 4,
        left,
        width,
        zIndex: 1000
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [usePortal, isOpen, canUseDOM]);

  // Don't show filters for Comments and Study Database columns
  const excludedColumns = ['COMMENTS', 'STUDY_DATABASE_NAME'];
  if (excludedColumns.includes(column.id)) {
    const isFirstActualColumn = showUsageComparison && column.id === 'ACTUAL_NUMBER_OF_REEL_PATIENTS';
    return (
      <th
        className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
          isFirstActualColumn ? 'border-l-2 border-gray-300' : ''
        } ${headerClassName}`}
        style={headerStyle}
      >
        {column.label}
      </th>
    );
  }
  
  // Check if this is the first actual column for divider
  // Note: This variable is used in the JSX rendering below for styling

  const getColumnType = (columnId: string): 'text' | 'date' | 'number' | 'module' | 'status' => {
    // Handle ChangeRecord specific columns
    if (columnId === 'timestamp' || columnId === 'Changed') {
      return 'date';
    }
    
    if (columnId.includes('DATE') || columnId === 'PROJECT_START_DATE' || columnId === 'PROJECT_END_DATE') {
      return 'date';
    }
    
    if (columnId.includes('NUMBER_OF_') || columnId.includes('ACTUAL_NUMBER_OF_') || 
        columnId === 'DURATION_IN_MONTHS' || columnId === 'PERFORMANCE_PERIOD_IN_MONTHS' ||
        columnId === 'PERIOD_OF_AUTO_RENEWAL_IN_MONTHS') {
      return 'number';
    }
    
    if (columnId === 'modules' || columnId === 'actualModules') {
      return 'module';
    }
    
    if (columnId === 'CONTRACT_STATUS' || columnId === 'STATUS') {
      return 'status';
    }
    
    return 'text';
  };

  const getUniqueValues = (columnId: string): string[] => {
    const values = new Set<string>();
    studies.forEach(study => {
      // Handle ChangeRecord column mappings
      let mappedColumnId = columnId;
      if (columnId === 'studyId') mappedColumnId = 'ID';
      else if (columnId === 'studyName') mappedColumnId = 'STUDY_NAME';
      else if (columnId === 'customerName') mappedColumnId = 'CUSTOMER_NAME';
      else if (columnId === 'timestamp' || columnId === 'Changed') mappedColumnId = 'LAST_CONNECTION_DATE';
      
      // Try mapped column first, then original column, then check if it's a custom field
      const studyRecord = study as Record<string, any>;
      const value = studyRecord[mappedColumnId] || studyRecord[columnId] || study[columnId as keyof Study];
      if (value && value.toString().trim() !== '') {
        values.add(value.toString());
      }
    });
    return Array.from(values).sort();
  };

  const getModuleOptions = (columnId: string): string[] => {
    if (columnId === 'modules') {
      return ['DICOM', 'ePRO', 'eDiary', 'IVRS', 'eConsent', 'Supply Management', 'SMS', 'Video Conferencing', 'Offline', 'WHODrug', 'MedDRA', 'Rewards'];
    } else if (columnId === 'actualModules') {
      return ['DICOM', 'ePRO', 'eDiary', 'IVRS', 'eConsent', 'Supply Management', 'SMS', 'Video Conferencing', 'Offline', 'WHODrug', 'MedDRA', 'Rewards'];
    }
    return [];
  };

  const columnType = getColumnType(column.id);
  const currentFilter = filters[column.id];
  const hasActiveFilter = currentFilter && (
    (currentFilter.type === 'text' && currentFilter.value?.search) ||
    (currentFilter.type === 'date' && (currentFilter.value?.from || currentFilter.value?.to)) ||
    (currentFilter.type === 'number' && (currentFilter.value?.from !== '' || currentFilter.value?.to !== '')) ||
    (currentFilter.type === 'status' && currentFilter.value?.length > 0) ||
    (currentFilter.type === 'module' && currentFilter.value?.length > 0)
  );

  const updateFilter = (newValue: any) => {
    const updatedFilters = { ...filters };
    if (newValue === null || (typeof newValue === 'object' && Object.values(newValue).every(v => !v))) {
      delete updatedFilters[column.id];
    } else {
      updatedFilters[column.id] = {
        type: columnType,
        value: newValue
      };
    }
    onFiltersChange(updatedFilters);
  };

  // clearFilter is available but not directly used in JSX - it's handled via updateFilter
  // Keeping it for potential future use or API consistency

  const toggleSort = (direction: 'asc' | 'desc') => {
    const currentValue = currentFilter?.value || {};

    if (currentValue.sort === direction) {
      const { sort, ...rest } = currentValue;
      const hasRemainingValues = Object.values(rest).some((value) => {
        if (value === null || value === undefined) return false;
        if (typeof value === 'string') return value.trim() !== '';
        if (Array.isArray(value)) return value.length > 0;
        return true;
      });

      if (hasRemainingValues) {
        updateFilter(rest);
      } else {
        updateFilter(null);
      }
    } else {
      updateFilter({ ...currentValue, sort: direction });
    }
  };

  const renderFilterContent = () => {
    switch (columnType) {
      case 'text':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input
                type="text"
                value={currentFilter?.value?.search || ''}
                onChange={(e) => updateFilter({ ...currentFilter?.value, search: e.target.value })}
                placeholder={`Search ${column.label.toLowerCase()}...`}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => toggleSort('asc')}
                className={`flex items-center px-3 py-1 text-xs rounded ${
                  currentFilter?.value?.sort === 'asc' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <SortAsc className="h-3 w-3 mr-1" />
                A-Z
              </button>
              <button
                onClick={() => toggleSort('desc')}
                className={`flex items-center px-3 py-1 text-xs rounded ${
                  currentFilter?.value?.sort === 'desc' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <SortDesc className="h-3 w-3 mr-1" />
                Z-A
              </button>
            </div>
          </div>
        );

      case 'date':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
              <input
                type="date"
                value={currentFilter?.value?.from || ''}
                onChange={(e) => updateFilter({ ...currentFilter?.value, from: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
              <input
                type="date"
                value={currentFilter?.value?.to || ''}
                onChange={(e) => updateFilter({ ...currentFilter?.value, to: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => toggleSort('asc')}
                className={`flex items-center px-3 py-1 text-xs rounded ${
                  currentFilter?.value?.sort === 'asc' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <SortAsc className="h-3 w-3 mr-1" />
                Newest
              </button>
              <button
                onClick={() => toggleSort('desc')}
                className={`flex items-center px-3 py-1 text-xs rounded ${
                  currentFilter?.value?.sort === 'desc' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <SortDesc className="h-3 w-3 mr-1" />
                Oldest
              </button>
            </div>
          </div>
        );

      case 'number':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Value</label>
              <input
                type="number"
                value={currentFilter?.value?.from || ''}
                onChange={(e) => updateFilter({ ...currentFilter?.value, from: e.target.value ? Number(e.target.value) : '' })}
                placeholder="Min"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Value</label>
              <input
                type="number"
                value={currentFilter?.value?.to || ''}
                onChange={(e) => updateFilter({ ...currentFilter?.value, to: e.target.value ? Number(e.target.value) : '' })}
                placeholder="Max"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => toggleSort('asc')}
                className={`flex items-center px-3 py-1 text-xs rounded ${
                  currentFilter?.value?.sort === 'asc' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <SortAsc className="h-3 w-3 mr-1" />
                A-Z
              </button>
              <button
                onClick={() => toggleSort('desc')}
                className={`flex items-center px-3 py-1 text-xs rounded ${
                  currentFilter?.value?.sort === 'desc' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <SortDesc className="h-3 w-3 mr-1" />
                Z-A
              </button>
            </div>
          </div>
        );

      case 'status':
        // Get unique statuses from data
        const uniqueStatusValues = getUniqueValues(column.id);
        // Define all possible statuses including "Deleted"
        const allPossibleStatuses = ['Live', 'Configuration', 'On-hold', 'Closed', 'Deleted'];
        // Combine and deduplicate, ensuring all possible statuses are included
        const statusValues = Array.from(new Set([...allPossibleStatuses, ...uniqueStatusValues]));
        // Sort statuses with "Deleted" at the end
        statusValues.sort((a, b) => {
          if (a === 'Deleted') return 1;
          if (b === 'Deleted') return -1;
          return a.localeCompare(b);
        });
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Status</label>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {statusValues.map((value) => (
                  <label key={value} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={currentFilter?.value?.includes(value) || false}
                      onChange={(e) => {
                        const currentValues = currentFilter?.value || [];
                        const newValues = e.target.checked
                          ? [...currentValues, value]
                          : currentValues.filter((v: string) => v !== value);
                        updateFilter(newValues);
                      }}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2"
                    />
                    <span className="text-sm text-gray-700">{value}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 'module':
        const moduleOptions = getModuleOptions(column.id);
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Modules</label>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {moduleOptions.map((module) => (
                  <label key={module} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={currentFilter?.value?.includes(module) || false}
                      onChange={(e) => {
                        const currentValues = currentFilter?.value || [];
                        const newValues = e.target.checked
                          ? [...currentValues, module]
                          : currentValues.filter((v: string) => v !== module);
                        updateFilter(newValues);
                      }}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2"
                    />
                    <span className="text-sm text-gray-700">{module}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <th
      ref={headerCellRef}
      className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider relative ${headerClassName}`}
      style={headerStyle}
    >
      <div className="flex items-center justify-between">
        <span>{column.label}</span>
        <div className="flex items-center space-x-1">
          {hasActiveFilter && (
            <Filter className="h-3 w-3 text-blue-600" />
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            {isOpen ? (
              <ChevronUp className="h-3 w-3 text-gray-400" />
            ) : (
              <ChevronDown className="h-3 w-3 text-gray-400" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        usePortal && canUseDOM
          ? createPortal(
              <div
                ref={dropdownRef}
                className="bg-white border border-gray-200 rounded-lg shadow-lg p-4"
                style={portalStyles}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-900">Filter {column.label}</h4>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {renderFilterContent()}
              </div>,
              document.body
            )
          : (
              <div
                ref={dropdownRef}
                className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-[100] p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-900">Filter {column.label}</h4>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {renderFilterContent()}
              </div>
            )
      )}
    </th>
  );
};

export default FilterableColumnHeader;
