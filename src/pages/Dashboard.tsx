import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStateContext } from '../context/AppStateContext';
import { useDataSource } from '../context/DataSourceContext';
import { useDailyStats } from '../hooks/useDailyStats';
import { useSnapshot } from '../context/SnapshotContext';
import type { Study, StudyStatusCounts } from '../types/study';
import { Calendar, X } from 'lucide-react';
import Header from '../components/Dashboard/Header';
import KPICards from '../components/Dashboard/KPICards';
import DonutChart from '../components/Dashboard/DonutChart';
import SixMonthLiveProjectsChart from '../components/Dashboard/WeeklyLiveProjectsChart';
import TableToolbar from '../components/Dashboard/TableToolbar';
import StudiesTable from '../components/Dashboard/StudiesTable';
import FullscreenTable from '../components/Dashboard/FullscreenTable';
import CSVUploadModal from '../components/CSVUploadModal';
import { applyFilters, sortStudies } from '../utils/filterUtils';
import { calculateStatusCounts } from '../utils/studyCounts';
import { exportStudiesToExcel } from '../utils/exportUtils';
import AISidebar from '../components/AISidebar/AISidebar';
import type { DashboardActions } from '../utils/actionMapper';

interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
}

const Dashboard = () => {
  const { appState } = useAppStateContext();
  const { isDatabaseMode } = useDataSource();
  const { 
    isViewingSnapshot, 
    snapshotStudies, 
    snapshotDate,
    clearSnapshot 
  } = useSnapshot();
  // Pass snapshotDate when viewing snapshot, null otherwise
  const sixMonthStats = useDailyStats(isViewingSnapshot ? snapshotDate : null);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [showUsageComparison, setShowUsageComparison] = useState(false);
  const [showCSVUpload, setShowCSVUpload] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [columnFilters, setColumnFilters] = useState<Record<string, { type: 'text' | 'date' | 'number' | 'module' | 'status'; value: any }>>({});
  const [selectedStudyIds, setSelectedStudyIds] = useState<Set<string>>(new Set());
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  
  const [columns, setColumns] = useState<ColumnConfig[]>([
    // Core identification (visible by default)
    { id: 'checkbox', label: 'Select', visible: true },
    { id: 'ID', label: 'Study ID', visible: true },
    { id: 'STUDY_NAME', label: 'Study Name', visible: true },
    { id: 'STUDY_ACRONYM', label: 'Study Acronym', visible: true },
    { id: 'CUSTOMER_NAME', label: 'Customer Name', visible: true },
    { id: 'CUSTOMER_ID', label: 'Customer ID', visible: true },
    { id: 'CONTRACT_STATUS', label: 'Status', visible: true },
    { id: 'modules', label: 'Modules', visible: true },
    { id: 'actualModules', label: 'Actual Modules', visible: true },
    { id: 'actualInputUsage', label: 'Actual Input Usage', visible: true },
    { id: 'contractedUsage', label: 'Contracted Usage', visible: false },
    { id: 'STUDY_DATABASE_NAME', label: 'Study Database', visible: true },
    
    // Additional identification (hidden by default)
    { id: 'HUBSPOT_ID', label: 'HubSpot ID', visible: false },
    { id: 'VERSION_NUMBER', label: 'Version Number', visible: false },
    { id: 'COMMENTS', label: 'Comments', visible: false },
    { id: 'STATUS', label: 'Study Status', visible: false },
    
    // Project dates (hidden by default)
    { id: 'PROJECT_START_DATE', label: 'Project Start Date', visible: false },
    { id: 'PROJECT_END_DATE', label: 'Project End Date', visible: false },
    
    // Phase dates (hidden by default)
    { id: 'DEV_PHASE_START_DATE', label: 'Dev Phase Start', visible: false },
    { id: 'TEST_PHASE_START_DATE', label: 'Test Phase Start', visible: false },
    { id: 'PROD_PHASE_START_DATE', label: 'Prod Phase Start', visible: false },
    { id: 'CLOSE_DATE', label: 'Close Date', visible: false },
    { id: 'ARCHIVING_DATE', label: 'Archiving Date', visible: false },
    { id: 'WIPING_DATE', label: 'Wiping Date', visible: false },
    { id: 'LAST_CONNECTION_DATE', label: 'Last Connection', visible: false },
    { id: 'FIRST_CONNECTION_DATE', label: 'First Connection', visible: false },
    { id: 'PLANNED_START_DATE', label: 'Planned Start', visible: false },
    { id: 'PLANNED_END_DATE', label: 'Planned End', visible: false },
    { id: 'EXECUTION_DATE', label: 'Execution Date', visible: false },
    
    // Actual usage numbers (hidden by default)
    { id: 'ACTUAL_NUMBER_OF_REEL_PATIENTS', label: 'Actual Reel Patients', visible: false },
    { id: 'ACTUAL_NUMBER_OF_TEST_PATIENTS', label: 'Actual Test Patients', visible: false },
    { id: 'ACTUAL_NUMBER_OF_SITES', label: 'Actual Sites', visible: false },
    { id: 'ACTUAL_NUMBER_OF_USERS', label: 'Actual Users', visible: false },
    { id: 'ACTUAL_NUMBER_OF_DICOM_IMAGES', label: 'Actual DICOM Images', visible: false },
    { id: 'ACTUAL_NUMBER_OF_PAGES_FORMS', label: 'Actual Form Pages', visible: false },
    { id: 'ACTUAL_NUMBER_OF_EDIT_CHECKS', label: 'Actual Edit Checks', visible: false },
    { id: 'ACTUAL_NUMBER_OF_ECRF_ITEMS', label: 'Actual eCRF Items', visible: false },
    { id: 'ACTUAL_NUMBER_OF_DATAPOINTS', label: 'Actual Datapoints', visible: false },
    { id: 'ACTUAL_NUMBER_OF_VISITS', label: 'Actual Visits', visible: false },
    
    // Actual module usage flags (hidden by default)
    { id: 'ACTUAL_USE_OFFLINE', label: 'Actual Use Offline', visible: false },
    { id: 'ACTUAL_USE_DICOM', label: 'Actual Use DICOM', visible: false },
    { id: 'ACTUAL_USE_VIDEO_CONFERENCING', label: 'Actual Use Video Conf', visible: false },
    { id: 'ACTUAL_USE_WHODRUG', label: 'Actual Use WHODrug', visible: false },
    { id: 'ACTUAL_USE_MEDDRA', label: 'Actual Use MedDRA', visible: false },
    { id: 'ACTUAL_USE_EPRO', label: 'Actual Use ePRO', visible: false },
    { id: 'ACTUAL_USE_EDIARY', label: 'Actual Use eDiary', visible: false },
    { id: 'ACTUAL_USE_ECONSENT', label: 'Actual Use eConsent', visible: false },
    { id: 'ACTUAL_USE_IRWS', label: 'Actual Use IRWS', visible: false },
    { id: 'ACTUAL_USE_SUPPLY_MANAGEMENT', label: 'Actual Use Supply Mgmt', visible: false },
    { id: 'ACTUAL_USE_SMS', label: 'Actual Use SMS', visible: false },
    { id: 'ACTUAL_USE_RYBBON_BHN_AWARDS', label: 'Actual Use Rewards', visible: false },
    
    // Study configuration (hidden by default)
    { id: 'STUDY_TYPE', label: 'Study Type', visible: false },
    { id: 'DURATION_IN_MONTHS', label: 'Duration (Months)', visible: false },
    { id: 'PERFORMANCE_PERIOD_IN_MONTHS', label: 'Performance Period (Months)', visible: false },
    { id: 'NUMBER_OF_PATIENTS', label: 'Number of Patients', visible: false },
    { id: 'NUMBER_OF_SITES', label: 'Number of Sites', visible: false },
    { id: 'NUMBER_OF_USERS', label: 'Number of Users', visible: false },
    { id: 'NUMBER_OF_DICOM_IMAGES', label: 'Number of DICOM Images', visible: false },
    { id: 'NUMBER_OF_FORM_PAGES', label: 'Number of Form Pages', visible: false },
    { id: 'NUMBER_OF_EDIT_CHECKS', label: 'Number of Edit Checks', visible: false },
    { id: 'ASSUMPTION_OF_CRF_ITEMS', label: 'Assumption of CRF Items', visible: false },
    { id: 'NUMBER_OF_VISITS', label: 'Number of Visits', visible: false },
    
    // Contracted module flags (hidden by default)
    { id: 'USE_OFFLINE', label: 'Use Offline', visible: false },
    { id: 'USE_DICOM', label: 'Use DICOM', visible: false },
    { id: 'USE_VIDEO_CONFERENCING', label: 'Use Video Conferencing', visible: false },
    { id: 'USE_WHODRUG', label: 'Use WHODrug', visible: false },
    { id: 'USE_MEDDRA', label: 'Use MedDRA', visible: false },
    { id: 'USE_EPRO', label: 'Use ePRO', visible: false },
    { id: 'USE_EDIARY', label: 'Use eDiary', visible: false },
    { id: 'USE_ECONSENT', label: 'Use eConsent', visible: false },
    { id: 'USE_IRWS', label: 'Use IRWS', visible: false },
    { id: 'USE_SUPPLY_MANAGEMENT', label: 'Use Supply Management', visible: false },
    { id: 'USE_SMS', label: 'Use SMS', visible: false },
    { id: 'USE_RYBBON_BHN_AWARDS', label: 'Use Rewards', visible: false },
    
    // Contract terms (hidden by default)
    { id: 'AUTO_RENEWAL', label: 'Auto Renewal', visible: false },
    { id: 'PERIOD_OF_AUTO_RENEWAL_IN_MONTHS', label: 'Renewal Period (Months)', visible: false },
    { id: 'CPI_INFLATION_ADJUSTMENT', label: 'CPI Inflation Adjustment', visible: false },
  ]);

  // Use snapshot studies if viewing snapshot, otherwise use current
  const currentStudies = isViewingSnapshot ? snapshotStudies : appState.studies;

  const statusCounts: StudyStatusCounts = useMemo(() => {
    return calculateStatusCounts(currentStudies);
  }, [currentStudies]);

  const filteredStudies = useMemo(() => {
    // Add debugging
    console.log('Dashboard filteredStudies useMemo:', {
      studiesCount: currentStudies?.length || 0,
      isViewingSnapshot,
      snapshotDate,
      searchTerm,
      columnFiltersCount: Object.keys(columnFilters).length,
      showSelectedOnly,
      selectedCount: selectedStudyIds.size
    });

    // Start with all studies (including deleted for display)
    let filtered = currentStudies || [];
    
    // Filter by selected studies if "Show Selected Only" is active
    if (showSelectedOnly && selectedStudyIds.size > 0) {
      filtered = filtered.filter(study => selectedStudyIds.has(study.ID));
    }

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      try {
        console.log('Searching for term:', term);
        console.log('Sample study object:', filtered[0]);
        
        filtered = filtered.filter(study => {
          if (!study) return false;
          
          // Search through all string fields in the study object
          const searchableFields = Object.values(study).filter(value => 
            typeof value === 'string' && value.length > 0
          );
          
          console.log('Searchable fields for study:', study.ID, searchableFields);
          
          const matches = searchableFields.some(field => 
            field.toLowerCase().includes(term)
          );
          
          console.log('Study matches:', study.ID, matches);
          
          return matches;
        });
        
        console.log('Filtered results after search:', filtered.length);
      } catch (error) {
        console.error('Error in search filter:', error);
        return [];
      }
    }

    // Apply column filters
    try {
      filtered = applyFilters(filtered, columnFilters);
    } catch (error) {
      console.error('Error in applyFilters:', error);
      return [];
    }
    
    // Apply sorting
    try {
      filtered = sortStudies(filtered, columnFilters);
    } catch (error) {
      console.error('Error in sortStudies:', error);
      return [];
    }

    console.log('Filtered studies result:', filtered.length);
    return filtered;
  }, [currentStudies, searchTerm, columnFilters, showSelectedOnly, Array.from(selectedStudyIds).sort().join(',')]); // Convert Set to sorted array string for dependency tracking

  const handleStudyClick = (study: Study) => {
    navigate(`/study/${encodeURIComponent(study.ID)}`);
  };

  const handleViewDetails = (study: Study) => {
    navigate(`/study/${encodeURIComponent(study.ID)}?tab=actual-usage`);
  };

  const handleColumnToggle = (columnId: string) => {
    setColumns(prev => prev.map(col => 
      col.id === columnId ? { ...col, visible: !col.visible } : col
    ));
  };

  const handleSelectAllColumns = () => {
    setColumns(prev => prev.map(col => ({ ...col, visible: true })));
  };

  const handleDeselectAllColumns = () => {
    setColumns(prev => prev.map(col => ({ ...col, visible: false })));
  };

  const handleFullscreenToggle = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleStatusClick = (status: string) => {
    setColumnFilters(prev => ({
      ...prev,
      CONTRACT_STATUS: {
        type: 'status',
        value: [status]
      }
    }));
  };

  const handleCustomerClick = (customerName: string) => {
    setColumnFilters(prev => ({
      ...prev,
      CUSTOMER_NAME: {
        type: 'text',
        value: { search: customerName }
      }
    }));
  };

  const handleTextFieldFilter = (field: string, value?: string, matchType: 'exact' | 'contains' = 'contains', isEmpty?: boolean) => {
    setColumnFilters(prev => {
      const newFilters = { ...prev };
      
      // Handle isEmpty filter
      if (isEmpty !== undefined) {
        newFilters[field] = {
          type: 'text',
          value: { isEmpty }
        };
      } else if (value) {
        if (matchType === 'exact') {
          // For exact match, we need to match the entire field value
          // Since filterUtils uses contains, we'll use a workaround
          // Store the exact value and filter will check if field exactly equals value
          newFilters[field] = {
            type: 'text',
            value: { search: value, exact: true }
          };
        } else {
          // For contains match (default)
          newFilters[field] = {
            type: 'text',
            value: { search: value }
          };
        }
      }
      
      return newFilters;
    });
  };

  const handleNumericFilter = (field: string, operator?: string, value?: number, isEmpty?: boolean) => {
    setColumnFilters(prev => {
      const newFilters = { ...prev };
      
      // Handle isEmpty filter
      if (isEmpty !== undefined) {
        newFilters[field] = {
          type: 'number',
          value: { isEmpty }
        };
      } else if (operator && value !== undefined) {
        // Convert operator to filter format
        // filterUtils uses 'from' (>=) and 'to' (<=) for number filters
        let filterValue: { from?: number; to?: number } = {};
        
        switch (operator) {
          case 'lt': // less than
            filterValue = { to: value - 1 };
            break;
          case 'lte': // less than or equal
            filterValue = { to: value };
            break;
          case 'gt': // greater than
            filterValue = { from: value + 1 };
            break;
          case 'gte': // greater than or equal
            filterValue = { from: value };
            break;
          case 'eq': // equal
            filterValue = { from: value, to: value };
            break;
          default:
            console.warn('Unknown operator:', operator);
            return newFilters;
        }
        
        newFilters[field] = {
          type: 'number',
          value: filterValue
        };
      }
      
      return newFilters;
    });
  };

  const handleDateFilter = (field: string, from?: string, to?: string, year?: number, isEmpty?: boolean) => {
    setColumnFilters(prev => {
      const newFilters = { ...prev };
      
      // Handle isEmpty filter
      if (isEmpty !== undefined) {
        newFilters[field] = {
          type: 'date',
          value: { isEmpty }
        };
      } else {
        let filterValue: { from?: string; to?: string; year?: number } = {};
        
        // If year is provided, set from/to to year boundaries
        if (year) {
          filterValue = {
            from: `${year}-01-01`,
            to: `${year}-12-31`,
            year
          };
        } else {
          // Use provided from/to dates
          if (from) filterValue.from = from;
          if (to) filterValue.to = to;
        }
        
        newFilters[field] = {
          type: 'date',
          value: filterValue
        };
      }
      
      return newFilters;
    });
  };

  const handleModuleFilter = (moduleType: 'contracted' | 'actual', modules: string[]) => {
    setColumnFilters(prev => {
      const newFilters = { ...prev };
      
      const columnId = moduleType === 'contracted' ? 'modules' : 'actualModules';
      
      newFilters[columnId] = {
        type: 'module',
        value: modules
      };
      
      return newFilters;
    });
  };

  const handleExceededLimitsFilter = (category?: 'usage' | 'modules' | 'both', specificField?: string) => {
    // Enable usage comparison view to show exceeded limits
    setShowUsageComparison(true);
    
    // Filter studies that have exceeded limits
    // This will be handled by the filter logic checking checkUsageExceedsLimit
    // For now, we'll use a special filter marker
    setColumnFilters(prev => ({
      ...prev,
      _exceededLimits: {
        type: 'text' as const,
        value: { 
          category: category || 'both',
          specificField 
        }
      }
    }));
  };

  const handleClearFilters = () => {
    setColumnFilters({});
    setSearchTerm('');
    setShowUsageComparison(false);
    setShowSelectedOnly(false);
    setSelectedStudyIds(new Set());
  };

  const handleSelectAllVisible = () => {
    const allVisibleIds = new Set(filteredStudies.map(study => study.ID));
    setSelectedStudyIds(allVisibleIds);
  };

  const handleExportSelected = () => {
    const selectedStudies = filteredStudies.filter(study => selectedStudyIds.has(study.ID));
    if (selectedStudies.length === 0) {
      alert('No studies selected for export');
      return;
    }
    exportStudiesToExcel(selectedStudies, columns);
  };

  const hasActiveFilters = Object.keys(columnFilters).length > 0 || searchTerm !== '';

  // Prepare dashboard actions for AI sidebar
  const dashboardActions: DashboardActions = {
    handleStatusClick,
    handleCustomerClick,
    handleTextFieldFilter,
    handleNumericFilter,
    handleDateFilter,
    handleModuleFilter,
    handleExceededLimitsFilter,
    handleClearFilters,
    setSearchTerm,
    setShowUsageComparison,
    setShowSelectedOnly,
    setIsFullscreen,
    setSelectedStudyIds,
    handleSelectAllVisible,
    handleExportSelected,
    showUsageComparison,
    showSelectedOnly,
    isFullscreen
  };

  // If in fullscreen mode, render only the fullscreen table
  if (isFullscreen) {
    // Filter out the actualInputUsage column for fullscreen mode
    const fullscreenColumns = columns.filter(column => column.id !== 'actualInputUsage');
    
    return (
      <>
        <AISidebar dashboardActions={dashboardActions} />
        <FullscreenTable
        studies={filteredStudies}
        columns={fullscreenColumns}
        onClose={() => setIsFullscreen(false)}
        onStudyClick={handleStudyClick}
        onViewDetails={handleViewDetails}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        showUsageComparison={showUsageComparison}
        onUsageComparisonToggle={setShowUsageComparison}
        onColumnToggle={handleColumnToggle}
        onSelectAllColumns={handleSelectAllColumns}
        onDeselectAllColumns={handleDeselectAllColumns}
        allStudies={appState.studies}
        columnFilters={columnFilters}
        onFiltersChange={setColumnFilters}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        selectedStudyIds={selectedStudyIds}
        onSelectedIdsChange={setSelectedStudyIds}
        showSelectedOnly={showSelectedOnly}
        onShowSelectedOnlyToggle={setShowSelectedOnly}
        onExportSelected={handleExportSelected}
      />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <AISidebar dashboardActions={dashboardActions} />
      
      {/* Snapshot Banner */}
      {isViewingSnapshot && (
        <div className="bg-blue-50 border-b border-blue-200 px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center">
              <Calendar className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900">
                Viewing snapshot from {snapshotDate}
              </span>
            </div>
            <button
              onClick={clearSnapshot}
              className="inline-flex items-center px-3 py-1 text-sm font-medium text-blue-700 hover:text-blue-900 hover:bg-blue-100 rounded-md transition-colors"
            >
              <X className="h-4 w-4 mr-1" />
              Exit Snapshot
            </button>
          </div>
        </div>
      )}

      <Header onUploadCSV={() => setShowCSVUpload(true)} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <KPICards 
          statusCounts={statusCounts} 
          onStatusClick={handleStatusClick}
          livePercentageChange={sixMonthStats.livePercentageChange}
          configPercentageChange={sixMonthStats.configPercentageChange}
          closedPercentageChange={sixMonthStats.closedPercentageChange}
          isDatabaseMode={isDatabaseMode}
        />
        
        <div className="mt-8">
          <DonutChart statusCounts={statusCounts} studies={currentStudies} onCustomerClick={handleCustomerClick} />
        </div>

        {/* Six-Month Live Projects Trend - Only show in database mode */}
        {isDatabaseMode && (
          <div className="mt-8">
            <SixMonthLiveProjectsChart referenceDate={isViewingSnapshot ? snapshotDate : null} />
          </div>
        )}

        <div className="mt-8">
          <TableToolbar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            showUsageComparison={showUsageComparison}
            onUsageComparisonToggle={setShowUsageComparison}
            columns={columns}
            onColumnToggle={handleColumnToggle}
            onSelectAllColumns={handleSelectAllColumns}
            onDeselectAllColumns={handleDeselectAllColumns}
            onFullscreenToggle={handleFullscreenToggle}
            isFullscreen={isFullscreen}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
            selectedStudyIds={selectedStudyIds}
            onSelectedIdsChange={setSelectedStudyIds}
            showSelectedOnly={showSelectedOnly}
            onShowSelectedOnlyToggle={setShowSelectedOnly}
            onExportSelected={handleExportSelected}
          />
          
          
          <div className="mt-4">
            <StudiesTable
              studies={filteredStudies.slice(0, 10)}
              onStudyClick={handleStudyClick}
              onViewDetails={handleViewDetails}
              columns={columns}
              filters={columnFilters}
              onFiltersChange={setColumnFilters}
              totalCount={statusCounts.total}
              showingCount={Math.min(10, filteredStudies.length)}
              showUsageComparison={showUsageComparison}
              selectedStudyIds={selectedStudyIds}
              onSelectedIdsChange={setSelectedStudyIds}
            />
            
            {filteredStudies.length > 10 && (
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  Showing first 10 of {filteredStudies.length} studies ({statusCounts.total} active). 
                  <button
                    onClick={handleFullscreenToggle}
                    className="ml-2 text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View all studies in fullscreen →
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showCSVUpload && (
        <CSVUploadModal onClose={() => setShowCSVUpload(false)} />
      )}
    </div>
  );
};

export default Dashboard;