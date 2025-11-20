/**
 * Pattern matching rules for common queries
 * These patterns are checked first (free) before falling back to AI
 */

export interface PatternMatch {
  type: string;
  params: Record<string, any>;
  confidence: number;
}

// Status values that can be filtered
const STATUS_VALUES = ['Live', 'Configuration', 'Closed', 'Deleted'];

// Synonyms for common actions
const SHOW_SYNONYMS = ['show', 'display', 'filter', 'see', 'list', 'give me', 'i want'];
const CLEAR_SYNONYMS = ['clear', 'remove', 'reset', 'delete'];
const EXPORT_SYNONYMS = ['export', 'download', 'save', 'get'];

/**
 * Normalize query by removing extra whitespace and converting to lowercase
 */
function normalizeQuery(query: string): string {
  return query.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Check if query contains any of the provided keywords
 */
function containsKeywords(query: string, keywords: string[]): boolean {
  const normalized = normalizeQuery(query);
  return keywords.some(keyword => normalized.includes(keyword.toLowerCase()));
}

/**
 * Extract status value from query
 */
function extractStatus(query: string): string | null {
  const normalized = normalizeQuery(query);
  
  for (const status of STATUS_VALUES) {
    if (normalized.includes(status.toLowerCase())) {
      return status;
    }
  }
  
  // Check for variations
  if (normalized.includes('live') || normalized.includes('active')) {
    return 'Live';
  }
  if (normalized.includes('config')) {
    return 'Configuration';
  }
  if (normalized.includes('closed') || normalized.includes('finished')) {
    return 'Closed';
  }
  
  return null;
}

/**
 * Extract customer name from query
 */
function extractCustomer(query: string): string | null {
  const normalized = normalizeQuery(query);
  
  // Look for patterns like "from [customer]", "customer [name]", "studies from [name]"
  const fromMatch = normalized.match(/(?:from|customer|by)\s+([a-z0-9\s]+?)(?:\s+(?:studies|projects|trials)|$)/i);
  if (fromMatch && fromMatch[1]) {
    return fromMatch[1].trim();
  }
  
  // Look for "studies from [name]"
  const studiesFromMatch = normalized.match(/studies?\s+from\s+([a-z0-9\s]+?)(?:\s|$)/i);
  if (studiesFromMatch && studiesFromMatch[1]) {
    return studiesFromMatch[1].trim();
  }
  
  return null;
}

/**
 * Pattern matching for common queries
 * Returns null if no pattern matches (will fall back to AI)
 */
export function matchQueryPattern(query: string): PatternMatch | null {
  const normalized = normalizeQuery(query);
  
  // FILTER_BY_STATUS patterns
  if (containsKeywords(normalized, SHOW_SYNONYMS)) {
    const status = extractStatus(normalized);
    if (status) {
      return {
        type: 'FILTER_BY_STATUS',
        params: { status },
        confidence: 0.95
      };
    }
  }
  
  // FILTER_BY_CUSTOMER patterns
  if (containsKeywords(normalized, SHOW_SYNONYMS)) {
    const customer = extractCustomer(normalized);
    if (customer && customer.length > 2) { // Minimum length to avoid false matches
      return {
        type: 'FILTER_BY_CUSTOMER',
        params: { customerName: customer },
        confidence: 0.90
      };
    }
  }
  
  // CLEAR_FILTERS patterns
  if (containsKeywords(normalized, CLEAR_SYNONYMS)) {
    if (normalized.includes('filter') || normalized.includes('all') || normalized.includes('everything')) {
      return {
        type: 'CLEAR_FILTERS',
        params: {},
        confidence: 0.95
      };
    }
  }
  
  // TOGGLE_USAGE_COMPARISON patterns
  if ((normalized.includes('usage') || normalized.includes('comparison')) && 
      (normalized.includes('show') || normalized.includes('toggle') || normalized.includes('view'))) {
    return {
      type: 'TOGGLE_USAGE_COMPARISON',
      params: {},
      confidence: 0.90
    };
  }
  
  // TOGGLE_SHOW_SELECTED_ONLY patterns
  if ((normalized.includes('selected') || normalized.includes('chosen')) && 
      (normalized.includes('only') || normalized.includes('show'))) {
    return {
      type: 'TOGGLE_SHOW_SELECTED_ONLY',
      params: {},
      confidence: 0.90
    };
  }
  
  // TOGGLE_FULLSCREEN patterns
  if (normalized.includes('fullscreen') || normalized.includes('full screen')) {
    return {
      type: 'TOGGLE_FULLSCREEN',
      params: {},
      confidence: 0.95
    };
  }
  
  // SEARCH patterns
  if (normalized.startsWith('search') || normalized.startsWith('find')) {
    const searchTerm = normalized.replace(/^(search|find)\s+for\s+/i, '').trim();
    if (searchTerm.length > 0) {
      return {
        type: 'SEARCH',
        params: { term: searchTerm },
        confidence: 0.90
      };
    }
  }
  
  // SELECT_ALL patterns
  if ((normalized.includes('select all') || normalized.includes('select everything')) &&
      !normalized.includes('deselect')) {
    return {
      type: 'SELECT_ALL',
      params: {},
      confidence: 0.95
    };
  }
  
  // DESELECT_ALL patterns
  if (normalized.includes('deselect') || normalized.includes('unselect')) {
    return {
      type: 'DESELECT_ALL',
      params: {},
      confidence: 0.95
    };
  }
  
  // EXPORT_SELECTED patterns
  if (containsKeywords(normalized, EXPORT_SYNONYMS) && 
      (normalized.includes('selected') || normalized.includes('chosen'))) {
    return {
      type: 'EXPORT_SELECTED',
      params: {},
      confidence: 0.90
    };
  }
  
  // No pattern matched
  return null;
}

