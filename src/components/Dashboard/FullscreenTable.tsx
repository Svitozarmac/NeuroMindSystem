import { X } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Study } from '../../types/study';
import { useAppStateContext } from '../../context/AppStateContext';
import StatusBadge from '../common/StatusBadge';
import ModuleIcons from '../common/ModuleIcons';
import TableToolbar from './TableToolbar';
import FilterableColumnHeader from './FilterableColumnHeader';
import ChangeTooltip from '../common/ChangeTooltip';
import { getChangeInfo } from '../../utils/changeTracking';
import { checkUsageExceedsLimit } from '../../utils/usageComparison';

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

interface FullscreenTableProps {
  studies: Study[];
  columns: ColumnConfig[];
  onClose: () => void;
  onStudyClick: (study: Study) => void;
  onViewDetails: (study: Study) => void;
  // Toolbar props
  searchTerm: string;
  onSearchChange: (term: string) => void;
  showUsageComparison: boolean;
  onUsageComparisonToggle: (enabled: boolean) => void;
  onColumnToggle: (columnId: string) => void;
  onSelectAllColumns: () => void;
  onDeselectAllColumns: () => void;
  // Filter props
  allStudies: Study[];
  columnFilters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onClearFilters?: () => void;
  hasActiveFilters?: boolean;
  selectedStudyIds: Set<string>;
  onSelectedIdsChange: (ids: Set<string>) => void;
  showSelectedOnly: boolean;
  onShowSelectedOnlyToggle: (enabled: boolean) => void;
  onExportSelected?: () => void;
}

const STICKY_COLUMN_ORDER = ['checkbox', 'ID', 'STUDY_NAME', 'STUDY_ACRONYM', 'CUSTOMER_NAME', 'CUSTOMER_ID', 'CONTRACT_STATUS'] as const;

const STICKY_COLUMN_WIDTHS: Record<string, number> = {
  checkbox: 60,
  ID: 160,
  STUDY_NAME: 260,
  STUDY_ACRONYM: 200,
  CUSTOMER_NAME: 240,
  CUSTOMER_ID: 200,
  CONTRACT_STATUS: 160
};

const buildStickyMetaMap = (columnsList: ColumnConfig[]) => {
  const meta: Record<string, { width: number; left: number; isLast: boolean }> = {};
  const activeStickyIds = STICKY_COLUMN_ORDER.filter((columnId) =>
    columnsList.some((column) => column.id === columnId)
  );

  let currentLeft = 0;
  activeStickyIds.forEach((columnId, index) => {
    const width = STICKY_COLUMN_WIDTHS[columnId] ?? 200;
    meta[columnId] = {
      width,
      left: currentLeft,
      isLast: index === activeStickyIds.length - 1
    };
    currentLeft += width;
  });

  return meta;
};

const STICKY_HEADER_BG = '#F9FAFB';
const STICKY_CELL_BG = '#FFFFFF';
const STICKY_HIGHLIGHT_BG = '#FEF2F2';

const FullscreenTable = ({ 
  studies, 
  columns, 
  onClose, 
  onStudyClick, 
  onViewDetails,
  searchTerm,
  onSearchChange,
  showUsageComparison,
  onUsageComparisonToggle,
  onColumnToggle,
  onSelectAllColumns,
  onDeselectAllColumns,
  allStudies,
  columnFilters,
  onFiltersChange,
  onClearFilters,
  hasActiveFilters,
  selectedStudyIds,
  onSelectedIdsChange,
  showSelectedOnly,
  onShowSelectedOnlyToggle,
  onExportSelected
}: FullscreenTableProps) => {
  const { getActualUsageForStudy } = useAppStateContext();

  // Handle checkbox toggle
  const handleCheckboxToggle = (studyId: string, checked: boolean) => {
    const newSelectedIds = new Set(selectedStudyIds);
    if (checked) {
      newSelectedIds.add(studyId);
    } else {
      newSelectedIds.delete(studyId);
    }
    onSelectedIdsChange(newSelectedIds);
  };

  // Handle select all visible studies
  const handleSelectAllVisible = () => {
    const allVisibleIds = new Set(studies.map(study => study.ID));
    onSelectedIdsChange(allVisibleIds);
  };

  // Get columns to display based on usage comparison mode
  const getVisibleColumns = () => {
    let visibleCols: ColumnConfig[];
    
    if (showUsageComparison) {
      // Show: ID, CUSTOMER_NAME, STATUS, all NUMBER_OF_* columns, all ACTUAL_NUMBER_OF_* columns
      const requiredColumns = [
        'ID',
        'CUSTOMER_NAME',
        'CONTRACT_STATUS',
        // Contracted limits
        'NUMBER_OF_PATIENTS',
        'NUMBER_OF_SITES',
        'NUMBER_OF_USERS',
        'NUMBER_OF_DICOM_IMAGES',
        'NUMBER_OF_FORM_PAGES',
        'NUMBER_OF_EDIT_CHECKS',
        'ASSUMPTION_OF_CRF_ITEMS',
        'NUMBER_OF_VISITS',
        // Actual usage
        'ACTUAL_NUMBER_OF_REEL_PATIENTS',
        'ACTUAL_NUMBER_OF_TEST_PATIENTS',
        'ACTUAL_NUMBER_OF_SITES',
        'ACTUAL_NUMBER_OF_USERS',
        'ACTUAL_NUMBER_OF_DICOM_IMAGES',
        'ACTUAL_NUMBER_OF_PAGES_FORMS',
        'ACTUAL_NUMBER_OF_EDIT_CHECKS',
        'ACTUAL_NUMBER_OF_ECRF_ITEMS',
        'ACTUAL_NUMBER_OF_DATAPOINTS',
        'ACTUAL_NUMBER_OF_VISITS'
      ];
      
      visibleCols = requiredColumns.map(colId => {
        const existingCol = columns.find(col => col.id === colId);
        if (existingCol) {
          return { ...existingCol, visible: true };
        }
        // Create column if it doesn't exist
        const labels: Record<string, string> = {
          'ID': 'Study ID',
          'CUSTOMER_NAME': 'Customer Name',
          'CONTRACT_STATUS': 'Status',
          'NUMBER_OF_PATIENTS': 'Contracted Patients',
          'NUMBER_OF_SITES': 'Contracted Sites',
          'NUMBER_OF_USERS': 'Contracted Users',
          'NUMBER_OF_DICOM_IMAGES': 'Contracted DICOM Images',
          'NUMBER_OF_FORM_PAGES': 'Contracted Form Pages',
          'NUMBER_OF_EDIT_CHECKS': 'Contracted Edit Checks',
          'ASSUMPTION_OF_CRF_ITEMS': 'Contracted eCRF Items',
          'NUMBER_OF_VISITS': 'Contracted Visits',
          'ACTUAL_NUMBER_OF_REEL_PATIENTS': 'Actual Patients',
          'ACTUAL_NUMBER_OF_TEST_PATIENTS': 'Actual Test Patients',
          'ACTUAL_NUMBER_OF_SITES': 'Actual Sites',
          'ACTUAL_NUMBER_OF_USERS': 'Actual Users',
          'ACTUAL_NUMBER_OF_DICOM_IMAGES': 'Actual DICOM Images',
          'ACTUAL_NUMBER_OF_PAGES_FORMS': 'Actual Form Pages',
          'ACTUAL_NUMBER_OF_EDIT_CHECKS': 'Actual Edit Checks',
          'ACTUAL_NUMBER_OF_ECRF_ITEMS': 'Actual eCRF Items',
          'ACTUAL_NUMBER_OF_DATAPOINTS': 'Actual Datapoints',
          'ACTUAL_NUMBER_OF_VISITS': 'Actual Visits'
        };
        return { id: colId, label: labels[colId] || colId, visible: true };
      });
    } else {
      visibleCols = columns.filter(col => col.visible);
    }
    
    // Group sticky columns together on the left
    // Separate sticky and non-sticky columns
    const stickyCols: ColumnConfig[] = [];
    const nonStickyCols: ColumnConfig[] = [];
    
    visibleCols.forEach(col => {
      if (STICKY_COLUMN_ORDER.includes(col.id as any)) {
        stickyCols.push(col);
      } else {
        nonStickyCols.push(col);
      }
    });
    
    // Sort sticky columns according to STICKY_COLUMN_ORDER
    stickyCols.sort((a, b) => {
      const indexA = STICKY_COLUMN_ORDER.indexOf(a.id as any);
      const indexB = STICKY_COLUMN_ORDER.indexOf(b.id as any);
      return indexA - indexB;
    });
    
    // Return sticky columns first, then non-sticky columns
    return [...stickyCols, ...nonStickyCols];
  };

  const visibleColumns = getVisibleColumns();
  const stickyMetaMap = buildStickyMetaMap(visibleColumns);

  const getStickyMeta = (columnId: string) => stickyMetaMap[columnId] ?? null;

  const getContractedModules = (study: Study): string[] => {
    const modules: string[] = [];
    if (study.USE_DICOM) modules.push('USE_DICOM');
    if (study.USE_EPRO) modules.push('USE_EPRO');
    if (study.USE_EDIARY) modules.push('USE_EDIARY');
    if (study.USE_IRWS) modules.push('USE_IRWS');
    if (study.USE_ECONSENT) modules.push('USE_ECONSENT');
    if (study.USE_SUPPLY_MANAGEMENT) modules.push('USE_SUPPLY_MANAGEMENT');
    if (study.USE_SMS) modules.push('USE_SMS');
    if (study.USE_VIDEO_CONFERENCING) modules.push('USE_VIDEO_CONFERENCING');
    if (study.USE_OFFLINE) modules.push('USE_OFFLINE');
    if (study.USE_WHODRUG) modules.push('USE_WHODRUG');
    if (study.USE_MEDDRA) modules.push('USE_MEDDRA');
    if (study.USE_RYBBON_BHN_AWARDS) modules.push('USE_RYBBON_BHN_AWARDS');
    return modules;
  };

  const getActualModulesFromCSV = (study: Study): string[] => {
    const modules: string[] = [];
    if (study.ACTUAL_USE_OFFLINE) modules.push('USE_OFFLINE');
    if (study.ACTUAL_USE_DICOM) modules.push('USE_DICOM');
    if (study.ACTUAL_USE_EPRO) modules.push('USE_EPRO');
    if (study.ACTUAL_USE_EDIARY) modules.push('USE_EDIARY');
    if (study.ACTUAL_USE_IRWS) modules.push('USE_IRWS');
    if (study.ACTUAL_USE_ECONSENT) modules.push('USE_ECONSENT');
    if (study.ACTUAL_USE_SUPPLY_MANAGEMENT) modules.push('USE_SUPPLY_MANAGEMENT');
    if (study.ACTUAL_USE_SMS) modules.push('USE_SMS');
    if (study.ACTUAL_USE_VIDEO_CONFERENCING) modules.push('USE_VIDEO_CONFERENCING');
    if (study.ACTUAL_USE_OFFLINE) modules.push('USE_OFFLINE');
    if (study.ACTUAL_USE_WHODRUG) modules.push('USE_WHODRUG');
    if (study.ACTUAL_USE_MEDDRA) modules.push('USE_MEDDRA');
    if (study.ACTUAL_USE_RYBBON_BHN_AWARDS) modules.push('USE_RYBBON_BHN_AWARDS');
    return modules;
  };

  const handleRowClick = (study: Study, event: React.MouseEvent) => {
    // Don't navigate if clicking on a button or link
    if ((event.target as HTMLElement).closest('button, a')) {
      return;
    }
    onStudyClick(study);
  };

  const wrapWithChangeTracking = (content: React.ReactNode, study: Study, fieldName: string) => {
    const { isChanged, previousValue, changeAge } = getChangeInfo(study, fieldName);
    
    if (!isChanged) {
      return content;
    }

    // Get the current value from the study data
    const currentValue = study[fieldName as keyof Study];

    // Don't try to stringify React components - just pass them through
    return (
      <ChangeTooltip 
        previousValue={previousValue} 
        currentValue={currentValue}
        changeAge={changeAge} 
        fieldName={fieldName}
      >
        {content}
      </ChangeTooltip>
    );
  };

  const renderCell = (study: Study, columnId: string) => {
    const contractedModules = getContractedModules(study);
    const actualModulesFromCSV = getActualModulesFromCSV(study);
    const actualModulesFromStorage = getActualUsageForStudy(study.ID);
    // Use CSV data if available, otherwise fall back to storage
    const actualModules = actualModulesFromCSV.length > 0 ? actualModulesFromCSV : actualModulesFromStorage;
    
    // Check if usage exceeds limits (only when in usage comparison mode)
    const usageComparison = showUsageComparison ? checkUsageExceedsLimit(study) : { exceedsLimit: false, exceededFields: [], exceededFieldsMap: {} };
    const exceededFieldsMap = usageComparison.exceededFieldsMap || {};
    
    // Helper to check if a specific field/column exceeds limit
    const fieldExceedsLimit = (colId: string): boolean => {
      if (!showUsageComparison) return false;
      
      // Map column IDs to their corresponding field names in exceededFieldsMap
      const fieldMap: Record<string, string> = {
        'NUMBER_OF_PATIENTS': 'patients',
        'NUMBER_OF_SITES': 'sites',
        'NUMBER_OF_USERS': 'users',
        'NUMBER_OF_DICOM_IMAGES': 'dicom',
        'NUMBER_OF_FORM_PAGES': 'forms',
        'NUMBER_OF_EDIT_CHECKS': 'editChecks',
        'ASSUMPTION_OF_CRF_ITEMS': 'ecrf',
        'NUMBER_OF_VISITS': 'visits',
        'ACTUAL_NUMBER_OF_REEL_PATIENTS': 'patients',
        'ACTUAL_NUMBER_OF_SITES': 'sites',
        'ACTUAL_NUMBER_OF_USERS': 'users',
        'ACTUAL_NUMBER_OF_DICOM_IMAGES': 'dicom',
        'ACTUAL_NUMBER_OF_PAGES_FORMS': 'forms',
        'ACTUAL_NUMBER_OF_EDIT_CHECKS': 'editChecks',
        'ACTUAL_NUMBER_OF_ECRF_ITEMS': 'ecrf',
        'ACTUAL_NUMBER_OF_VISITS': 'visits'
      };
      
      const fieldKey = fieldMap[colId];
      return fieldKey ? !!exceededFieldsMap[fieldKey] : false;
    };

    switch (columnId) {
      case 'checkbox':
        return (
          <input 
            type="checkbox" 
            checked={selectedStudyIds.has(study.ID)}
            onChange={(e) => {
              e.stopPropagation();
              handleCheckboxToggle(study.ID, e.target.checked);
            }}
            onClick={(e) => e.stopPropagation()}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
          />
        );
      case 'ID':
        const idContent = (
        <span
          className="text-sm font-medium text-blue-600 hover:text-blue-800 block truncate"
          title={study.ID}
        >
            {study.ID}
            {study.CONTRACT_STATUS === 'Deleted' && (
              <span className="ml-2 text-red-600 font-semibold">(deleted)</span>
            )}
          </span>
        );
        return wrapWithChangeTracking(idContent, study, columnId);
      case 'modules':
        const modulesContent = <ModuleIcons modules={contractedModules} />;
        return wrapWithChangeTracking(modulesContent, study, columnId);
      case 'actualModules':
        const actualModulesContent = <ModuleIcons modules={actualModules} />;
        return wrapWithChangeTracking(actualModulesContent, study, columnId);
      case 'actualInputUsage':
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(study);
            }}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View Details
          </button>
        );
      case 'STUDY_DATABASE_NAME':
        return (
          <button
            onClick={(e) => e.stopPropagation()}
            disabled
            className="text-gray-400 text-sm font-medium cursor-not-allowed"
          >
            Open
          </button>
        );
      case 'CUSTOMER_NAME':
        const customerContent = (
        <span
          className="text-sm text-gray-900 block truncate"
          title={study.CUSTOMER_NAME || '—'}
        >
          {study.CUSTOMER_NAME || '—'}
        </span>
        );
        return wrapWithChangeTracking(customerContent, study, columnId);
      case 'CONTRACT_STATUS':
        const statusContent = <StatusBadge status={study.CONTRACT_STATUS} />;
        return wrapWithChangeTracking(statusContent, study, columnId);
      // Contracted limits columns
      case 'NUMBER_OF_PATIENTS':
      case 'NUMBER_OF_SITES':
      case 'NUMBER_OF_USERS':
      case 'NUMBER_OF_DICOM_IMAGES':
      case 'NUMBER_OF_FORM_PAGES':
      case 'NUMBER_OF_EDIT_CHECKS':
      case 'ASSUMPTION_OF_CRF_ITEMS':
      case 'NUMBER_OF_VISITS': {
        const value = study[columnId as keyof Study];
        const displayValue = value ? String(value) : '0';
        const exceeds = fieldExceedsLimit(columnId);
        const content = (
          <span className={`text-sm font-medium ${exceeds ? 'text-blue-700' : 'text-gray-900'}`}>
            {displayValue}
          </span>
        );
        return wrapWithChangeTracking(content, study, columnId);
      }
      // Actual usage columns
      case 'ACTUAL_NUMBER_OF_REEL_PATIENTS':
      case 'ACTUAL_NUMBER_OF_TEST_PATIENTS':
      case 'ACTUAL_NUMBER_OF_SITES':
      case 'ACTUAL_NUMBER_OF_USERS':
      case 'ACTUAL_NUMBER_OF_DICOM_IMAGES':
      case 'ACTUAL_NUMBER_OF_PAGES_FORMS':
      case 'ACTUAL_NUMBER_OF_EDIT_CHECKS':
      case 'ACTUAL_NUMBER_OF_ECRF_ITEMS':
      case 'ACTUAL_NUMBER_OF_DATAPOINTS':
      case 'ACTUAL_NUMBER_OF_VISITS': {
        const value = study[columnId as keyof Study];
        const displayValue = value ? String(value) : '0';
        const exceeds = fieldExceedsLimit(columnId);
        const content = (
          <span className={`text-sm font-medium ${exceeds ? 'text-red-600 font-semibold' : 'text-gray-900'}`}>
            {displayValue}
          </span>
        );
        return wrapWithChangeTracking(content, study, columnId);
      }
      case 'USE_OFFLINE':
      case 'USE_DICOM':
      case 'USE_VIDEO_CONFERENCING':
      case 'USE_WHODRUG':
      case 'USE_MEDDRA':
      case 'USE_EPRO':
      case 'USE_EDIARY':
      case 'USE_ECONSENT':
      case 'USE_IRWS':
      case 'USE_SUPPLY_MANAGEMENT':
      case 'USE_SMS':
      case 'USE_RYBBON_BHN_AWARDS':
        const useValue = study[columnId as keyof Study];
        const useContent = (
          <span className={`text-sm ${useValue ? 'text-green-600' : 'text-gray-400'}`}>
            {useValue ? 'Yes' : 'No'}
          </span>
        );
        return wrapWithChangeTracking(useContent, study, columnId);
      case 'ACTUAL_USE_OFFLINE':
      case 'ACTUAL_USE_DICOM':
      case 'ACTUAL_USE_VIDEO_CONFERENCING':
      case 'ACTUAL_USE_WHODRUG':
      case 'ACTUAL_USE_MEDDRA':
      case 'ACTUAL_USE_EPRO':
      case 'ACTUAL_USE_EDIARY':
      case 'ACTUAL_USE_ECONSENT':
      case 'ACTUAL_USE_IRWS':
      case 'ACTUAL_USE_SUPPLY_MANAGEMENT':
      case 'ACTUAL_USE_SMS':
      case 'ACTUAL_USE_RYBBON_BHN_AWARDS':
        const actualUseValue = study[columnId as keyof Study];
        const actualUseContent = (
          <span className={`text-sm ${actualUseValue ? 'text-green-600' : 'text-gray-400'}`}>
            {actualUseValue ? 'Yes' : 'No'}
          </span>
        );
        return wrapWithChangeTracking(actualUseContent, study, columnId);
      case 'PROJECT_START_DATE':
      case 'PROJECT_END_DATE':
        const dateValue = study[columnId as keyof Study];
        if (!dateValue) return <span className="text-sm text-gray-400">—</span>;
        try {
          const date = new Date(dateValue as string);
          const dateContent = (
            <span className="text-sm text-gray-900">
              {date.toLocaleDateString('en-GB')}
            </span>
          );
          return wrapWithChangeTracking(dateContent, study, columnId);
        } catch {
          const displayDateValue = typeof dateValue === 'object' && dateValue !== null ? 
            JSON.stringify(dateValue) : dateValue;
          const dateContent = <span className="text-sm text-gray-900">{displayDateValue}</span>;
          return wrapWithChangeTracking(dateContent, study, columnId);
        }
      default:
        // For all other fields, display the raw value
        const value = study[columnId as keyof Study];
        const displayValue = typeof value === 'object' && value !== null ? 
          JSON.stringify(value) : String(value || '—');
        const defaultContent = (
          <span className="text-sm text-gray-900 block truncate" title={displayValue}>
            {displayValue}
          </span>
        );
        return wrapWithChangeTracking(defaultContent, study, columnId);
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <h2 className="text-xl font-semibold text-gray-900">
          Studies Table - Fullscreen ({studies.length} studies)
        </h2>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
          title="Exit Fullscreen"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Toolbar */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          showUsageComparison={showUsageComparison}
          onUsageComparisonToggle={onUsageComparisonToggle}
          columns={columns}
          onColumnToggle={onColumnToggle}
          onSelectAllColumns={onSelectAllColumns}
          onDeselectAllColumns={onDeselectAllColumns}
          selectedStudyIds={selectedStudyIds}
          onSelectedIdsChange={onSelectedIdsChange}
          showSelectedOnly={showSelectedOnly}
          onShowSelectedOnlyToggle={onShowSelectedOnlyToggle}
          onFullscreenToggle={() => {}} // No-op since we're already in fullscreen
          isFullscreen={true}
          onClearFilters={onClearFilters}
          onExportSelected={onExportSelected}
          hasActiveFilters={hasActiveFilters}
        />
      </div>


      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              {visibleColumns.map((column, index) => {
                const stickyMeta = getStickyMeta(column.id);
                
                // Find the next visible column to determine if this is the last sticky column
                // Disable sticky columns in comparison view
                const nextColumn = visibleColumns[index + 1];
                const nextColumnIsSticky = nextColumn && !showUsageComparison ? !!getStickyMeta(nextColumn.id) : false;
                const isLastStickyColumn = stickyMeta && !nextColumnIsSticky && !showUsageComparison;
                
                const headerStyle: CSSProperties = stickyMeta && !showUsageComparison
                  ? {
                      position: 'sticky',
                      left: stickyMeta.left,
                      top: 0,
                      zIndex: column.id === 'checkbox' ? 80 : 70,
                      background: STICKY_HEADER_BG,
                      minWidth: stickyMeta.width,
                      width: stickyMeta.width,
                      maxWidth: stickyMeta.width
                    }
                  : {
                      position: 'sticky',
                      top: 0,
                      zIndex: 60,
                      background: '#F9FAFB'
                    };

                if (column.id === 'checkbox') {
                  const allVisibleSelected = studies.length > 0 && studies.every(study => selectedStudyIds.has(study.ID));
                  const someVisibleSelected = studies.some(study => selectedStudyIds.has(study.ID));
                  return (
                    <th
                      key={column.id}
                      className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider relative ${
                        stickyMeta ? 'bg-gray-50' : ''
                      } ${isLastStickyColumn ? 'sticky-column-shadow sticky-column-shadow-header' : ''}`}
                      style={headerStyle}
                    >
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        ref={(input) => {
                          if (input) input.indeterminate = someVisibleSelected && !allVisibleSelected;
                        }}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleSelectAllVisible();
                          } else {
                            const newSelectedIds = new Set(selectedStudyIds);
                            studies.forEach(study => newSelectedIds.delete(study.ID));
                            onSelectedIdsChange(newSelectedIds);
                          }
                        }}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        title={allVisibleSelected ? 'Deselect all visible' : 'Select all visible'}
                      />
                    </th>
                  );
                }

                return (
                  <FilterableColumnHeader
                    key={column.id}
                    column={column}
                    studies={allStudies}
                    filters={columnFilters}
                    onFiltersChange={onFiltersChange}
                    showUsageComparison={showUsageComparison}
                    headerStyle={headerStyle}
                    headerClassName={`relative ${stickyMeta ? 'bg-gray-50' : ''} ${isLastStickyColumn ? 'sticky-column-shadow sticky-column-shadow-header' : ''}`}
                    usePortal
                  />
                );
              })}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {studies.map((study) => {
              // Check if usage exceeds limits (only when in usage comparison mode)
              const usageComparison = showUsageComparison ? checkUsageExceedsLimit(study) : { exceedsLimit: false, exceededFields: [], exceededFieldsMap: {} };
              const exceededFieldsMap = usageComparison.exceededFieldsMap || {};
              
              // Helper to check if a specific field/column exceeds limit
              const fieldExceedsLimit = (colId: string): boolean => {
                if (!showUsageComparison) return false;
                
                const fieldMap: Record<string, string> = {
                  'NUMBER_OF_PATIENTS': 'patients',
                  'NUMBER_OF_SITES': 'sites',
                  'NUMBER_OF_USERS': 'users',
                  'NUMBER_OF_DICOM_IMAGES': 'dicom',
                  'NUMBER_OF_FORM_PAGES': 'forms',
                  'NUMBER_OF_EDIT_CHECKS': 'editChecks',
                  'ASSUMPTION_OF_CRF_ITEMS': 'ecrf',
                  'NUMBER_OF_VISITS': 'visits',
                  'ACTUAL_NUMBER_OF_REEL_PATIENTS': 'patients',
                  'ACTUAL_NUMBER_OF_SITES': 'sites',
                  'ACTUAL_NUMBER_OF_USERS': 'users',
                  'ACTUAL_NUMBER_OF_DICOM_IMAGES': 'dicom',
                  'ACTUAL_NUMBER_OF_PAGES_FORMS': 'forms',
                  'ACTUAL_NUMBER_OF_EDIT_CHECKS': 'editChecks',
                  'ACTUAL_NUMBER_OF_ECRF_ITEMS': 'ecrf',
                  'ACTUAL_NUMBER_OF_VISITS': 'visits'
                };
                
                const fieldKey = fieldMap[colId];
                return fieldKey ? !!exceededFieldsMap[fieldKey] : false;
              };
              
              return (
                <tr 
                  key={study.ID} 
                  className={`hover:bg-gray-50 cursor-pointer ${
                    study.CONTRACT_STATUS === 'Deleted' 
                      ? 'bg-gray-100 opacity-70' 
                      : ''
                  }`}
                  onClick={(e) => handleRowClick(study, e)}
                >
                  {visibleColumns.map((column, colIndex) => {
                    const { isChanged } = getChangeInfo(study, column.id);
                    const shouldHighlightCell = showUsageComparison && fieldExceedsLimit(column.id);
                    // Add divider before first actual column (ACTUAL_NUMBER_OF_REEL_PATIENTS)
                    const isFirstActualColumn = showUsageComparison && column.id === 'ACTUAL_NUMBER_OF_REEL_PATIENTS';
                    const highlightActive = isChanged || shouldHighlightCell;
                    const stickyMeta = getStickyMeta(column.id);
                    
                    // Find the next visible column to determine if this is the last sticky column
                    // Disable sticky columns in comparison view
                    const nextColumn = visibleColumns[colIndex + 1];
                    const nextColumnIsSticky = nextColumn && !showUsageComparison ? !!getStickyMeta(nextColumn.id) : false;
                    const isLastStickyColumn = stickyMeta && !nextColumnIsSticky && !showUsageComparison;
                    
                    const baseZIndex = column.id === 'checkbox' ? 55 : 40;
                    const cellStyle: CSSProperties | undefined = stickyMeta && !showUsageComparison
                      ? {
                          position: 'sticky',
                          left: stickyMeta.left,
                          minWidth: stickyMeta.width,
                          width: stickyMeta.width,
                          maxWidth: stickyMeta.width,
                          background: highlightActive ? STICKY_HIGHLIGHT_BG : STICKY_CELL_BG,
                          zIndex: highlightActive ? baseZIndex + 5 : baseZIndex
                        }
                      : undefined;
                    return (
                      <td 
                        key={column.id} 
                        className={`px-6 py-4 whitespace-nowrap relative ${
                          highlightActive ? 'bg-red-50 border-l-4 border-red-400' : 'bg-white'
                        } ${
                          isFirstActualColumn ? 'border-l-2 border-gray-300' : ''
                        } ${isLastStickyColumn ? 'sticky-column-shadow sticky-column-shadow-cell' : ''}`}
                        style={cellStyle}
                      >
                        {renderCell(study, column.id)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {studies.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No studies found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FullscreenTable;
