import { useState, useRef, useEffect } from 'react';
import { Search, Maximize2, Settings, ChevronDown, X, Eye, CheckSquare, Calendar, History, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SnapshotModal from './SnapshotModal';
import { useSnapshot } from '../../context/SnapshotContext';

interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
}

interface TableToolbarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  showUsageComparison: boolean;
  onUsageComparisonToggle: (enabled: boolean) => void;
  columns: ColumnConfig[];
  onColumnToggle: (columnId: string) => void;
  onSelectAllColumns: () => void;
  onDeselectAllColumns: () => void;
  onFullscreenToggle: () => void;
  isFullscreen: boolean;
  onClearFilters?: () => void;
  hasActiveFilters?: boolean;
  selectedStudyIds: Set<string>;
  onSelectedIdsChange: (ids: Set<string>) => void;
  showSelectedOnly: boolean;
  onShowSelectedOnlyToggle: (enabled: boolean) => void;
  onExportSelected?: () => void;
}

interface ColumnGroup {
  category: string;
  columns: ColumnConfig[];
}

// Function to group columns by category
const getGroupedColumns = (columns: ColumnConfig[]): ColumnGroup[] => {
  const groups: { [key: string]: ColumnConfig[] } = {
    'Study Info': [],
    'Customer Info': [],
    'Actual Usage Input': [],
    'Actual Modules': [],
    'Contracted Modules': [],
    'Dates': [],
    'Miscellaneous': []
  };

  columns.forEach(column => {
    const { id } = column;
    
    // Study Info
    if (['HUBSPOT_ID', 'STUDY_NAME', 'STUDY_ACRONYM', 'STUDY_DATABASE_NAME', 'VERSION_NUMBER', 'CONTRACT_STATUS', 'COMMENTS', 'STATUS'].includes(id)) {
      groups['Study Info'].push(column);
    }
    // Customer Info
    else if (['ID', 'CUSTOMER_NAME', 'CUSTOMER_ID'].includes(id)) {
      groups['Customer Info'].push(column);
    }
    // Actual Usage Input
    else if (['ACTUAL_NUMBER_OF_REEL_PATIENTS', 'ACTUAL_NUMBER_OF_TEST_PATIENTS', 'ACTUAL_NUMBER_OF_SITES', 'ACTUAL_NUMBER_OF_USERS', 'ACTUAL_NUMBER_OF_DICOM_IMAGES', 'ACTUAL_NUMBER_OF_PAGES_FORMS', 'ACTUAL_NUMBER_OF_EDIT_CHECKS', 'ACTUAL_NUMBER_OF_ECRF_ITEMS', 'ACTUAL_NUMBER_OF_DATAPOINTS', 'ACTUAL_NUMBER_OF_VISITS'].includes(id)) {
      groups['Actual Usage Input'].push(column);
    }
    // Actual Modules
    else if (['ACTUAL_USE_OFFLINE', 'ACTUAL_USE_DICOM', 'ACTUAL_USE_VIDEO_CONFERENCING', 'ACTUAL_USE_WHODRUG', 'ACTUAL_USE_MEDDRA', 'ACTUAL_USE_EPRO', 'ACTUAL_USE_EDIARY', 'ACTUAL_USE_ECONSENT', 'ACTUAL_USE_IRWS', 'ACTUAL_USE_SUPPLY_MANAGEMENT', 'ACTUAL_USE_SMS', 'ACTUAL_USE_RYBBON_BHN_AWARDS'].includes(id)) {
      groups['Actual Modules'].push(column);
    }
    // Contracted Modules
    else if (['USE_OFFLINE', 'USE_DICOM', 'USE_VIDEO_CONFERENCING', 'USE_WHODRUG', 'USE_MEDDRA', 'USE_EPRO', 'USE_EDIARY', 'USE_ECONSENT', 'USE_IRWS', 'USE_SUPPLY_MANAGEMENT', 'USE_SMS', 'USE_RYBBON_BHN_AWARDS'].includes(id)) {
      groups['Contracted Modules'].push(column);
    }
    // Dates
    else if (['DEV_PHASE_START_DATE', 'TEST_PHASE_START_DATE', 'PROD_PHASE_START_DATE', 'CLOSE_DATE', 'ARCHIVING_DATE', 'WIPING_DATE', 'LAST_CONNECTION_DATE', 'FIRST_CONNECTION_DATE', 'PROJECT_START_DATE', 'PROJECT_END_DATE', 'PLANNED_START_DATE', 'PLANNED_END_DATE', 'EXECUTION_DATE'].includes(id)) {
      groups['Dates'].push(column);
    }
    // Miscellaneous (everything else)
    else {
      groups['Miscellaneous'].push(column);
    }
  });

  // Convert to array and filter out empty groups
  return Object.entries(groups)
    .filter(([_, columns]) => columns.length > 0)
    .map(([category, columns]) => ({ category, columns }));
};

const TableToolbar = ({ 
  searchTerm, 
  onSearchChange, 
  showUsageComparison,
  onUsageComparisonToggle, 
  columns,
  onColumnToggle,
  onSelectAllColumns,
  onDeselectAllColumns,
  onFullscreenToggle,
  isFullscreen,
  onClearFilters,
  hasActiveFilters,
  selectedStudyIds,
  onSelectedIdsChange,
  showSelectedOnly,
  onShowSelectedOnlyToggle,
  onExportSelected
}: TableToolbarProps) => {
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showSnapshotModal, setShowSnapshotModal] = useState(false);
  const [showHistoryDropdown, setShowHistoryDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const historyDropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { isViewingSnapshot, clearSnapshot } = useSnapshot();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowColumnDropdown(false);
        setSelectedCategory(null);
      }
      if (historyDropdownRef.current && !historyDropdownRef.current.contains(event.target as Node)) {
        setShowHistoryDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Helper functions for category-level operations
  const handleCategorySelectAll = (categoryColumns: ColumnConfig[]) => {
    categoryColumns.forEach(column => {
      if (!column.visible) {
        onColumnToggle(column.id);
      }
    });
  };

  const handleCategoryDeselectAll = (categoryColumns: ColumnConfig[]) => {
    categoryColumns.forEach(column => {
      if (column.visible) {
        onColumnToggle(column.id);
      }
    });
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(selectedCategory === category ? null : category);
  };
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search studies by ID, name, customer, database, comments, status, or any CSV field..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          />
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center space-x-4">
          {/* Usage Comparison Toggle */}
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showUsageComparison}
              onChange={(e) => onUsageComparisonToggle(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Usage comparison view</span>
          </label>

          {/* Show Selected Only Button */}
          {selectedStudyIds.size > 0 && (
            <button
              onClick={() => onShowSelectedOnlyToggle(!showSelectedOnly)}
              className={`inline-flex items-center px-3 py-2 border shadow-sm text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                showSelectedOnly
                  ? 'border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
              title={`${showSelectedOnly ? 'Show all studies' : 'Show only selected studies'} (${selectedStudyIds.size} selected)`}
            >
              {showSelectedOnly ? <X className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              {showSelectedOnly ? 'Show All' : `Show Selected (${selectedStudyIds.size})`}
            </button>
          )}

          {/* Export Selected Button */}
          {selectedStudyIds.size > 0 && onExportSelected && (
            <button
              onClick={onExportSelected}
              className="inline-flex items-center px-3 py-2 border border-green-500 bg-green-50 text-green-700 hover:bg-green-100 shadow-sm text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              title={`Export ${selectedStudyIds.size} selected studies to Excel`}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Selected ({selectedStudyIds.size})
            </button>
          )}

          {/* Clear Selection Button */}
          {selectedStudyIds.size > 0 && (
            <button
              onClick={() => onSelectedIdsChange(new Set())}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              title="Clear all selections"
            >
              <CheckSquare className="h-4 w-4 mr-2" />
              Clear Selection
            </button>
          )}

          {/* History Button with Dropdown */}
          {isViewingSnapshot ? (
            <button
              onClick={clearSnapshot}
              className="inline-flex items-center px-3 py-2 border border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md text-sm leading-4 font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              title="Exit snapshot and return to current data"
            >
              <X className="h-4 w-4 mr-2" />
              Exit Snapshot
            </button>
          ) : (
            <div className="relative" ref={historyDropdownRef}>
              <button
                onClick={() => setShowHistoryDropdown(!showHistoryDropdown)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 rounded-md text-sm leading-4 font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                title="View history"
              >
                <History className="h-4 w-4 mr-2" />
                History
                <ChevronDown className="h-4 w-4 ml-2" />
              </button>
              
              {showHistoryDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setShowSnapshotModal(true);
                        setShowHistoryDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    >
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      View Snapshots
                    </button>
                    <button
                      onClick={() => {
                        navigate('/changes-history');
                        setShowHistoryDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    >
                      <History className="h-4 w-4 mr-2 text-gray-400" />
                      View Changes History
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fullscreen Button */}
          <button 
            onClick={onFullscreenToggle}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          {/* Customize Columns Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setShowColumnDropdown(!showColumnDropdown)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Settings className="h-4 w-4 mr-2" />
              Customize Columns
              <ChevronDown className="h-4 w-4 ml-2" />
            </button>
            
            {showColumnDropdown && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                <div className="py-2">
                  <div className="px-4 py-2 text-sm font-medium text-gray-900 border-b border-gray-100">
                    Show/Hide Columns
                  </div>
                  
                  {/* Global Select All / Deselect All buttons */}
                  <div className="px-4 py-2 border-b border-gray-100">
                    <div className="flex space-x-2">
                      <button
                        onClick={onSelectAllColumns}
                        className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                      >
                        Select All
                      </button>
                      <button
                        onClick={onDeselectAllColumns}
                        className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                      >
                        Deselect All
                      </button>
                    </div>
                  </div>
                  
                  {/* Two-level dropdown */}
                  <div className="max-h-64 overflow-y-auto">
                    {!selectedCategory ? (
                      // Show categories
                      getGroupedColumns(columns).map((group) => (
                        <button
                          key={group.category}
                          onClick={() => handleCategoryClick(group.category)}
                          className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          <span className="font-medium">{group.category}</span>
                          <span className="text-xs text-gray-500">
                            {group.columns.filter(col => col.visible).length}/{group.columns.length} selected
                          </span>
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        </button>
                      ))
                    ) : (
                      // Show columns for selected category
                      (() => {
                        const selectedGroup = getGroupedColumns(columns).find(g => g.category === selectedCategory);
                        if (!selectedGroup) return null;
                        
                        return (
                          <div>
                            {/* Back button and category header */}
                            <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                              <div className="flex items-center justify-between">
                                <button
                                  onClick={() => setSelectedCategory(null)}
                                  className="flex items-center text-sm text-gray-600 hover:text-gray-800"
                                >
                                  <ChevronDown className="h-4 w-4 mr-1 rotate-90" />
                                  Back
                                </button>
                                <span className="text-sm font-medium text-gray-900">{selectedCategory}</span>
                                <div className="w-8"></div> {/* Spacer for centering */}
                              </div>
                            </div>
                            
                            {/* Category-level select all/deselect all */}
                            <div className="px-4 py-2 border-b border-gray-100">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleCategorySelectAll(selectedGroup.columns)}
                                  className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                                >
                                  Select All in {selectedCategory}
                                </button>
                                <button
                                  onClick={() => handleCategoryDeselectAll(selectedGroup.columns)}
                                  className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                                >
                                  Deselect All in {selectedCategory}
                                </button>
                              </div>
                            </div>
                            
                            {/* Individual column checkboxes */}
                            {selectedGroup.columns.map((column) => (
                              <label
                                key={column.id}
                                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={column.visible}
                                  onChange={() => onColumnToggle(column.id)}
                                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-3"
                                />
                                {column.label}
                              </label>
                            ))}
                          </div>
                        );
                      })()
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && onClearFilters && (
            <button 
              onClick={onClearFilters}
              className="inline-flex items-center px-3 py-2 border border-red-300 shadow-sm text-sm leading-4 font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              title="Clear all filters"
            >
              <X className="h-4 w-4 mr-2" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Snapshot Modal */}
      <SnapshotModal
        isOpen={showSnapshotModal}
        onClose={() => setShowSnapshotModal(false)}
      />
    </div>
  );
};

export default TableToolbar;