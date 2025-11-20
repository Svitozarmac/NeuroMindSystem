/**
 * Action Mapper - Maps interpreted actions to dashboard handlers
 * 
 * This connects the query interpreter to actual dashboard functions
 */

import type { InterpretedAction } from './queryInterpreter';

const MODULE_NAME_MAP: Record<string, string> = {
  'dicom': 'DICOM',
  'use_dicom': 'DICOM',
  'dicom integration': 'DICOM',
  'epro': 'ePRO',
  'use_epro': 'ePRO',
  'electronic patient reported outcomes': 'ePRO',
  'ediary': 'eDiary',
  'use_ediary': 'eDiary',
  'ivrs': 'IVRS',
  'use_irws': 'IVRS',
  'irws': 'IVRS',
  'econsent': 'eConsent',
  'use_econsent': 'eConsent',
  'supply management': 'Supply Management',
  'use_supply_management': 'Supply Management',
  'supply mgmt': 'Supply Management',
  'sms': 'SMS',
  'use_sms': 'SMS',
  'video conferencing': 'Video Conferencing',
  'use_video_conferencing': 'Video Conferencing',
  'offline': 'Offline',
  'use_offline': 'Offline',
  'whodrug': 'WHODrug',
  'use_whodrug': 'WHODrug',
  'meddra': 'MedDRA',
  'use_meddra': 'MedDRA',
  'rewards': 'Rewards',
  'rybbon': 'Rewards',
  'bhn awards': 'Rewards',
  'use_rybbon_bhn_awards': 'Rewards'
};

function normalizeModuleName(name: unknown): string | null {
  if (typeof name !== 'string') {
    return null;
  }

  const trimmed = name.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (MODULE_NAME_MAP[lower]) {
    return MODULE_NAME_MAP[lower];
  }

  // If it already matches expected casing, keep it
  const exact = Object.values(MODULE_NAME_MAP).find(
    validName => validName.toLowerCase() === lower
  );
  return exact || null;
}

export interface DashboardActions {
  // Filter actions
  handleStatusClick: (status: string) => void;
  handleCustomerClick: (customerName: string) => void;
  handleTextFieldFilter: (field: string, value?: string, matchType?: 'exact' | 'contains', isEmpty?: boolean) => void;
  handleNumericFilter: (field: string, operator?: string, value?: number, isEmpty?: boolean) => void;
  handleDateFilter: (field: string, from?: string, to?: string, year?: number, isEmpty?: boolean) => void;
  handleModuleFilter: (moduleType: 'contracted' | 'actual', modules: string[]) => void;
  handleExceededLimitsFilter: (category?: 'usage' | 'modules' | 'both', specificField?: string) => void;
  handleClearFilters: () => void;
  setSearchTerm: (term: string) => void;
  
  // Toggle actions
  setShowUsageComparison: (value: boolean) => void;
  setShowSelectedOnly: (value: boolean) => void;
  setIsFullscreen: (value: boolean) => void;
  
  // Selection actions
  setSelectedStudyIds: (ids: Set<string>) => void;
  handleSelectAllVisible: () => void;
  
  // Export actions
  handleExportSelected?: () => void;
  
  // Current state (for toggles)
  showUsageComparison: boolean;
  showSelectedOnly: boolean;
  isFullscreen: boolean;
}

export interface ActionResult {
  success: boolean;
  message: string;
  requiresClarification?: boolean;
  options?: string[];
  context?: string;
}

/**
 * Execute action based on interpreted query
 */
export function executeAction(
  action: InterpretedAction,
  handlers: DashboardActions
): ActionResult {
  try {
    switch (action.type) {
      case 'FILTER_BY_STATUS':
        if (action.params.status) {
          handlers.handleStatusClick(action.params.status);
          return {
            success: true,
            message: `Filtered by status: ${action.params.status}`
          };
        }
        return { success: false, message: 'Status not specified' };
      
      case 'FILTER_BY_CUSTOMER':
        if (action.params.customerName) {
          // Extract only the customer name, not phrases like "name is X"
          const customerName = action.params.customerName.replace(/^(name\s+is\s+|customer\s+name\s+is\s+)/i, '').trim();
          handlers.handleCustomerClick(customerName);
          return {
            success: true,
            message: `Filtered by customer: ${customerName}`
          };
        }
        return { success: false, message: 'Customer name not specified' };
      
      case 'FILTER_BY_TEXT_FIELD':
        if (action.params.field) {
          // Handle isEmpty filter
          if (action.params.isEmpty !== undefined) {
            handlers.handleTextFieldFilter(action.params.field, undefined, 'contains', action.params.isEmpty);
            const isEmptyText = action.params.isEmpty ? 'empty or missing' : 'with value';
            return {
              success: true,
              message: `Filtered by ${action.params.field} (${isEmptyText})`
            };
          }
          
          if (action.params.value) {
            const matchType = (action.params.matchType as 'exact' | 'contains') || 'contains';
            handlers.handleTextFieldFilter(action.params.field, action.params.value, matchType);
            const matchTypeText = matchType === 'exact' ? 'exactly' : 'containing';
            return {
              success: true,
              message: `Filtered by ${action.params.field} ${matchTypeText} "${action.params.value}"`
            };
          }
        }
        return { success: false, message: 'Text field filter parameters not specified correctly' };
      
      case 'FILTER_BY_NUMERIC':
        if (action.params.field) {
          // Handle isEmpty filter
          if (action.params.isEmpty !== undefined) {
            handlers.handleNumericFilter(action.params.field, undefined, undefined, action.params.isEmpty);
            const isEmptyText = action.params.isEmpty ? 'empty or missing' : 'with value';
            return {
              success: true,
              message: `Filtered by ${action.params.field} (${isEmptyText})`
            };
          }
          
          if (action.params.operator && typeof action.params.value === 'number') {
            handlers.handleNumericFilter(action.params.field, action.params.operator, action.params.value);
            const operatorMap: Record<string, string> = {
              'lt': 'less than',
              'lte': 'less than or equal to',
              'gt': 'greater than',
              'gte': 'greater than or equal to',
              'eq': 'equal to'
            };
            const operatorText = operatorMap[action.params.operator as string] || action.params.operator;
            return {
              success: true,
              message: `Filtered by ${action.params.field} ${operatorText} ${action.params.value}`
            };
          }
        }
        return { success: false, message: 'Numeric filter parameters not specified correctly' };
      
      case 'FILTER_BY_DATE': {
        if (action.params.field) {
          // Handle isEmpty filter
          if (action.params.isEmpty !== undefined) {
            handlers.handleDateFilter(action.params.field, undefined, undefined, undefined, action.params.isEmpty);
            const isEmptyText = action.params.isEmpty ? 'empty or missing' : 'with date';
            return {
              success: true,
              message: `Filtered by ${action.params.field} (${isEmptyText})`
            };
          }
          
          const from = action.params.from as string | undefined;
          const to = action.params.to as string | undefined;
          const year = action.params.year as number | undefined;
          
          handlers.handleDateFilter(action.params.field, from, to, year);
          
          let dateMessage = `Filtered by ${action.params.field}`;
          if (year) {
            dateMessage = `Filtered by ${action.params.field} in ${year}`;
          } else if (from && to) {
            dateMessage = `Filtered by ${action.params.field} from ${from} to ${to}`;
          } else if (from) {
            dateMessage = `Filtered by ${action.params.field} from ${from}`;
          } else if (to) {
            dateMessage = `Filtered by ${action.params.field} until ${to}`;
          }
          
          return {
            success: true,
            message: dateMessage
          };
        }
        return { success: false, message: 'Date filter field not specified' };
      }
      
      case 'ASK_FOR_CLARIFICATION': {
        const question = action.params.question || 'Could you please provide more details?';
        const options = action.params.options as string[] | undefined;
        const context = action.params.context as string | undefined;
        
        let clarificationMessage = question;
        if (options && options.length > 0) {
          clarificationMessage += `\n\nOptions:\n${options.map((opt, idx) => `${idx + 1}. ${opt}`).join('\n')}`;
        }
        if (context) {
          clarificationMessage = `${context}\n\n${clarificationMessage}`;
        }
        
        return {
          success: true,
          message: clarificationMessage,
          requiresClarification: true,
          options,
          context
        };
      }
      
      case 'FILTER_BY_MODULE': {
        const rawModuleType = action.params.moduleType;
        const moduleType: 'contracted' | 'actual' = rawModuleType === 'actual' ? 'actual' : 'contracted';

        const rawModules = action.params.modules;
        let modules: string[] = [];

        if (Array.isArray(rawModules)) {
          modules = rawModules
            .map(normalizeModuleName)
            .filter((name): name is string => !!name);
        } else if (typeof rawModules === 'string') {
          const normalized = normalizeModuleName(rawModules);
          if (normalized) {
            modules = [normalized];
          }
        } else if (rawModules && typeof rawModules === 'object') {
          // Handle cases where modules might come as { name: 'DICOM' }
          const possibleName = (rawModules as { name?: string }).name;
          const normalized = normalizeModuleName(possibleName);
          if (normalized) {
            modules = [normalized];
          }
        }

        if (modules.length === 0) {
          return { success: false, message: 'Module filter parameters not specified correctly' };
        }

        handlers.handleModuleFilter(moduleType, modules);
        const moduleTypeText = moduleType === 'contracted' ? 'contracted' : 'actual';
        const modulesText = modules.length === 1 ? modules[0] : modules.join(', ');

        return {
          success: true,
          message: `Filtered by ${moduleTypeText} module(s): ${modulesText}`
        };
      }
      
      case 'FILTER_BY_EXCEEDED_LIMITS': {
        const category = action.params.category || 'both';
        const specificField = action.params.specificField;
        handlers.handleExceededLimitsFilter(category, specificField);
        let exceededMessage = `Showing studies with exceeded limits`;
        if (specificField) {
          exceededMessage += ` for ${specificField}`;
        }
        exceededMessage += ` (${category})`;
        return {
          success: true,
          message: exceededMessage
        };
      }
      
      case 'MULTI_FILTER':
        if (action.params.filters && Array.isArray(action.params.filters)) {
          const filters = action.params.filters as InterpretedAction[];
          const messages: string[] = [];
          
          // Execute each filter action sequentially
          for (const filterAction of filters) {
            const result = executeAction(filterAction, handlers);
            if (result.success) {
              messages.push(result.message);
            } else {
              messages.push(`Failed: ${result.message}`);
            }
          }
          
          return {
            success: true,
            message: `Applied ${filters.length} filter(s): ${messages.join('; ')}`
          };
        }
        return { success: false, message: 'Multi-filter parameters not specified correctly' };
      
      case 'SEARCH':
        if (action.params.term) {
          handlers.setSearchTerm(action.params.term);
          return {
            success: true,
            message: `Searching for: ${action.params.term}`
          };
        }
        return { success: false, message: 'Search term not specified' };
      
      case 'TOGGLE_USAGE_COMPARISON':
        handlers.setShowUsageComparison(!handlers.showUsageComparison);
        return {
          success: true,
          message: handlers.showUsageComparison 
            ? 'Disabled usage comparison view' 
            : 'Enabled usage comparison view'
        };
      
      case 'TOGGLE_SHOW_SELECTED_ONLY':
        handlers.setShowSelectedOnly(!handlers.showSelectedOnly);
        return {
          success: true,
          message: handlers.showSelectedOnly 
            ? 'Disabled selected studies only view' 
            : 'Enabled selected studies only view'
        };
      
      case 'TOGGLE_FULLSCREEN':
        handlers.setIsFullscreen(!handlers.isFullscreen);
        return {
          success: true,
          message: handlers.isFullscreen 
            ? 'Exited fullscreen view' 
            : 'Entered fullscreen view'
        };
      
      case 'CLEAR_FILTERS':
        handlers.handleClearFilters();
        return {
          success: true,
          message: 'Cleared all filters'
        };
      
      case 'SELECT_ALL':
        handlers.handleSelectAllVisible();
        return {
          success: true,
          message: 'Selected all visible studies'
        };
      
      case 'DESELECT_ALL':
        handlers.setSelectedStudyIds(new Set());
        return {
          success: true,
          message: 'Deselected all studies'
        };
      
      case 'EXPORT_SELECTED':
        if (handlers.handleExportSelected) {
          handlers.handleExportSelected();
          return {
            success: true,
            message: 'Exporting selected studies...'
          };
        }
        return { success: false, message: 'Export functionality not available' };
      
      case 'UNKNOWN':
        return {
          success: false,
          message: 'I couldn\'t understand that query. Try: "show live studies", "clear filters", or "search for [term]"'
        };
      
      default:
        return {
          success: false,
          message: `Unknown action type: ${action.type}`
        };
    }
  } catch (error) {
    console.error('Error executing action:', error);
    return {
      success: false,
      message: `Error executing action: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

