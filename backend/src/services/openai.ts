/**
 * OpenAI Service - Secure backend implementation
 * Uses Function Calling instead of large system prompt
 */

import OpenAI from 'openai';

// Minimal system prompt - functions provide the details
const SYSTEM_PROMPT = `You are a dashboard assistant for a clinical study management system.
Your job is to classify the user's natural-language query and call exactly ONE of the available functions.

GENERAL RULES:
- If the query contains MULTIPLE conditions (e.g., connected by "and", "where", "with", commas, or separate clauses), ALWAYS call multi_filter.  
- If the query contains ONE condition, call the corresponding individual filter function.
- Module-related keywords (offline, DICOM, ePRO, eDiary, IVRS, etc.) ALWAYS take priority over customer filters.
- Extract ONLY clean values (e.g., “Pfizer”, not “customer is Pfizer”).
- If information is missing (e.g., missing field or comparison target), call ask_for_clarification instead of guessing.
- Contracted vs actual logic, module usage, and exceeded limits are defined by function schemas — rely on function definitions, not assumptions.
- ALWAYS follow the schemas of each function when constructing arguments.

Your output must be a function call. Do not return plain text. 
`;





// Define all available functions
const FUNCTIONS = [
  {
    name: 'filter_by_status',
    description: 'Filter studies by contract status (Live, Configuration, Closed, Deleted)',
    parameters: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['Live', 'Configuration', 'Closed', 'Deleted'],
          description: 'The contract status to filter by'
        }
      },
      required: ['status']
    }
  },
  {
    name: 'filter_by_customer',
    description: 'Filter studies by customer name. Use only for simple standalone queries mentioning a customer (e.g., "from Pfizer"). Do NOT use if query includes module keywords.',
    parameters: {
      type: 'object',
      properties: {
        customerName: {
          type: 'string',
          description: 'The customer name to filter by (extract only the name, not phrases like "name is X")'
        }
      },
      required: ['customerName']
    }
  },
  {
    name: 'filter_by_text_field',
    description: 'Filter by any text field with optional exact/contains matching or empty value filtering',
    parameters: {
      type: 'object',
      properties: {
        field: {
          type: 'string',
          enum: ['ID', 'STUDY_NAME', 'STUDY_ACRONYM', 'CUSTOMER_NAME', 'CUSTOMER_ID', 'STUDY_DATABASE_NAME', 'VERSION_NUMBER', 'HUBSPOT_ID', 'COMMENTS', 'STATUS', 'STUDY_TYPE', 'AUTO_RENEWAL', 'CPI_INFLATION_ADJUSTMENT'],
          description: 'The text field to filter by'
        },
        value: {
          type: 'string',
          description: 'The value to search for (optional if isEmpty is provided)'
        },
        matchType: {
          type: 'string',
          enum: ['exact', 'contains'],
          description: 'Match type: exact for exact match, contains for partial match (default: contains)'
        },
        isEmpty: {
          type: 'boolean',
          description: 'If true, filter for empty/null values. If false, filter for non-empty values.'
        }
      },
      required: ['field']
    }
  },
  {
    name: 'search',
    description: 'Search across all study fields for a search term',
    parameters: {
      type: 'object',
      properties: {
        term: {
          type: 'string',
          description: 'The search term to find across all fields'
        }
      },
      required: ['term']
    }
  },
  {
    name: 'filter_by_numeric',
    description: 'Filter by numeric field using comparison operators or empty value filtering',
    parameters: {
      type: 'object',
      properties: {
        field: {
          type: 'string',
          enum: [
            'ACTUAL_NUMBER_OF_REEL_PATIENTS', 'ACTUAL_NUMBER_OF_TEST_PATIENTS', 'ACTUAL_NUMBER_OF_SITES',
            'ACTUAL_NUMBER_OF_USERS', 'ACTUAL_NUMBER_OF_DICOM_IMAGES', 'ACTUAL_NUMBER_OF_PAGES_FORMS',
            'ACTUAL_NUMBER_OF_EDIT_CHECKS', 'ACTUAL_NUMBER_OF_ECRF_ITEMS', 'ACTUAL_NUMBER_OF_DATAPOINTS',
            'ACTUAL_NUMBER_OF_VISITS', 'NUMBER_OF_PATIENTS', 'NUMBER_OF_SITES', 'NUMBER_OF_USERS',
            'NUMBER_OF_DICOM_IMAGES', 'NUMBER_OF_FORM_PAGES', 'NUMBER_OF_EDIT_CHECKS',
            'ASSUMPTION_OF_CRF_ITEMS', 'NUMBER_OF_VISITS', 'DURATION_IN_MONTHS',
            'PERFORMANCE_PERIOD_IN_MONTHS', 'PERIOD_OF_AUTO_RENEWAL_IN_MONTHS'
          ],
          description: 'The numeric field to filter by'
        },
        operator: {
          type: 'string',
          enum: ['lt', 'gt', 'eq', 'lte', 'gte'],
          description: 'Comparison operator: lt (less than), gt (greater than), eq (equal), lte (less than or equal), gte (greater than or equal)'
        },
        value: {
          type: 'number',
          description: 'The numeric value to compare against'
        },
        isEmpty: {
          type: 'boolean',
          description: 'If true, filter for empty/null/zero values. If false, filter for non-zero values.'
        }
      },
      required: ['field']
    }
  },
  {
    name: 'filter_by_date',
    description: 'Filter by date field using date range, year, or empty value filtering',
    parameters: {
      type: 'object',
      properties: {
        field: {
          type: 'string',
          enum: [
            'PROJECT_START_DATE', 'PROJECT_END_DATE', 'DEV_PHASE_START_DATE', 'TEST_PHASE_START_DATE',
            'PROD_PHASE_START_DATE', 'CLOSE_DATE', 'ARCHIVING_DATE', 'WIPING_DATE',
            'LAST_CONNECTION_DATE', 'FIRST_CONNECTION_DATE', 'PLANNED_START_DATE',
            'PLANNED_END_DATE', 'EXECUTION_DATE'
          ],
          description: 'The date field to filter by'
        },
        from: {
          type: 'string',
          format: 'date',
          description: 'Start date in YYYY-MM-DD format'
        },
        to: {
          type: 'string',
          format: 'date',
          description: 'End date in YYYY-MM-DD format'
        },
        year: {
          type: 'number',
          description: 'Filter by entire year (Jan 1 - Dec 31 of that year)'
        },
        isEmpty: {
          type: 'boolean',
          description: 'If true, filter for empty/null dates. If false, filter for non-empty dates.'
        }
      },
      required: ['field']
    }
  },
  {
    name: 'filter_by_module',
    description: 'Filter by module(s) and module type. CRITICAL: If query mentions any module keyword (offline, DICOM, ePRO, etc.), always use this function, never filter_by_customer.',
    parameters: {
      type: 'object',
      properties: {
        moduleType: {
          type: 'string',
          enum: ['contracted', 'actual'],
          description: 'Module type: contracted (default when just "modules" mentioned), actual (when "actual modules" mentioned)'
        },
        modules: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['DICOM', 'ePRO', 'eDiary', 'IVRS', 'eConsent', 'Supply Management', 'SMS', 'Video Conferencing', 'Offline', 'WHODrug', 'MedDRA', 'Rewards']
          },
          description: 'Array of module names. Extract only module names, map lowercase to proper case: offline→Offline, dicom→DICOM, epro→ePRO, etc.'
        }
      },
      required: ['moduleType', 'modules']
    }
  },
  {
    name: 'filter_by_exceeded_limits',
    description: 'Filter studies where actual usage exceeds contracted limits. Can filter by category (usage numbers, modules, or both) and optionally by specific field.',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['usage', 'modules', 'both'],
          description: 'Category to check: usage (for numeric limits), modules (for module usage), both (default)'
        },
        specificField: {
          type: 'string',
          description: 'Optional: specific field to check. For usage: patients, sites, users, dicom, forms, editChecks, ecrf, visits. For modules: module name like DICOM, ePRO, etc.'
        }
      }
    }
  },
  {
    name: 'multi_filter',
    description: 'Apply multiple filters together. MANDATORY when query contains multiple conditions (connected by "and", "where", "with", "that", commas, or multiple clauses). Each filter in the array must be a complete action object with "type" (action name in UPPER_SNAKE_CASE) and "params" (the parameters for that action). Examples: "studies where status is Live and last connection before 2025" → multi_filter with FILTER_BY_STATUS and FILTER_BY_DATE. "output studies where last connection was before 2025 and status live" → multi_filter with FILTER_BY_DATE and FILTER_BY_STATUS. "deleted studies where last connection was in 2024" → multi_filter with FILTER_BY_STATUS and FILTER_BY_DATE. "show live studies from Pfizer" → multi_filter with FILTER_BY_STATUS and FILTER_BY_CUSTOMER.',
    parameters: {
      type: 'object',
      properties: {
        filters: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: {
                type: 'string',
                enum: ['FILTER_BY_STATUS', 'FILTER_BY_DATE', 'FILTER_BY_TEXT_FIELD', 'FILTER_BY_NUMERIC', 'FILTER_BY_MODULE', 'FILTER_BY_CUSTOMER', 'FILTER_BY_EXCEEDED_LIMITS'],
                description: 'The action type in UPPER_SNAKE_CASE format. Must be one of: FILTER_BY_STATUS, FILTER_BY_DATE, FILTER_BY_TEXT_FIELD, FILTER_BY_NUMERIC, FILTER_BY_MODULE, FILTER_BY_CUSTOMER, FILTER_BY_EXCEEDED_LIMITS'
              },
              params: {
                type: 'object',
                description: 'The parameters for this action, matching the parameters of the corresponding filter function. For FILTER_BY_STATUS: {"status": "Live"}. For FILTER_BY_DATE: {"field": "LAST_CONNECTION_DATE", "to": "2024-12-31"}. For FILTER_BY_TEXT_FIELD: {"field": "CUSTOMER_NAME", "value": "Pfizer"}. For FILTER_BY_NUMERIC: {"field": "NUMBER_OF_PATIENTS", "operator": "gt", "value": 50}. For FILTER_BY_MODULE: {"moduleType": "contracted", "modules": ["DICOM"]}. For FILTER_BY_CUSTOMER: {"customerName": "Pfizer"}.'
              }
            },
            required: ['type', 'params'],
            description: 'A complete filter action object with type and params. Example: {"type": "FILTER_BY_STATUS", "params": {"status": "Live"}}'
          },
          description: 'Array of filter action objects to apply together. Each object must have "type" and "params" fields. Minimum 2 filters required for multi_filter.'
        }
      },
      required: ['filters']
    }
  },
  {
    name: 'ask_for_clarification',
    description: 'Ask the user to specify missing or ambiguous information. Use when date/numeric field is unclear, query is ambiguous, or key information is missing.',
    parameters: {
      type: 'object',
      properties: {
        question: {
          type: 'string',
          description: 'The clarification question to ask the user'
        },
        options: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional: list of options the user can choose from'
        },
        context: {
          type: 'string',
          description: 'Optional: context about what the user originally asked'
        }
      },
      required: ['question']
    }
  },
  {
    name: 'select_all',
    description: 'Select all currently visible studies (respects active filters)',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'deselect_all',
    description: 'Clear all study selections',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'toggle_show_selected_only',
    description: 'Toggle showing only selected studies (requires studies to already be selected)',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'toggle_usage_comparison',
    description: 'Toggle usage comparison view (shows contracted vs actual side by side)',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'toggle_fullscreen',
    description: 'Toggle fullscreen table view',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'clear_filters',
    description: 'Clear all filters and search',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'export_selected',
    description: 'Export only selected studies',
    parameters: {
      type: 'object',
      properties: {}
    }
  }
];

export interface AIActionResponse {
  type: string;
  params: Record<string, any>;
  confidence: number;
  reasoning?: string;
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Initialize OpenAI client
let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error('OpenAI API key not found. Please set OPENAI_API_KEY in backend/.env file');
    }
    
    openaiClient = new OpenAI({
      apiKey: apiKey
    });
  }
  
  return openaiClient;
}

/**
 * Convert function call to action response format
 */
function functionCallToAction(functionCall: OpenAI.Chat.Completions.ChatCompletionMessage.FunctionCall): AIActionResponse {
  const functionName = functionCall.name;
  
  // Convert snake_case function names to UPPER_SNAKE_CASE action types
  // e.g., "filter_by_status" -> "FILTER_BY_STATUS"
  const actionType = functionName.toUpperCase();
  
  let params: Record<string, any> = {};
  
  try {
    if (functionCall.arguments) {
      params = JSON.parse(functionCall.arguments);
    }
  } catch (error) {
    console.error('Error parsing function arguments:', error);
  }
  
  return {
    type: actionType,
    params,
    confidence: 0.9, // Function calls are high confidence
    reasoning: `Called function: ${functionName}`
  };
}

/**
 * Interpret query using OpenAI Function Calling
 */
export async function interpretQueryWithAI(
  query: string,
  conversationHistory: ConversationMessage[] = []
): Promise<AIActionResponse> {
  try {
    console.log('🔑 Getting OpenAI client...');
    const client = getOpenAIClient();
    
    const modelName = 'gpt-4o-mini';
    
    // Build messages array with conversation history
    const messages: Array<OpenAI.Chat.Completions.ChatCompletionMessageParam> = [
      { role: 'system', content: SYSTEM_PROMPT }
    ];
    
    // Add conversation history (last 10 messages to stay within token limits)
    const recentHistory = conversationHistory.slice(-10);
    recentHistory.forEach(msg => {
      messages.push({
        role: msg.role,
        content: msg.content
      });
    });
    
    // Add current query
    messages.push({
      role: 'user',
      content: query
    });
    
    console.log('📤 Sending request to OpenAI with function calling:', {
      model: modelName,
      queryLength: query.length,
      queryPreview: query.substring(0, 50) + '...',
      historyMessages: recentHistory.length,
      functionsCount: FUNCTIONS.length
    });
    
    const completion = await client.chat.completions.create({
      model: modelName,
      messages: messages,
      functions: FUNCTIONS,
      function_call: 'auto', // Let the model decide when to call functions
      temperature: 0.3,
      max_tokens: 500
    });
    
    console.log('📥 OpenAI API response received');
    const message = completion.choices[0]?.message;
    
    // Check if the model wants to call a function
    if (message?.function_call) {
      console.log('🔧 Function call detected:', message.function_call.name);
      const action = functionCallToAction(message.function_call);
      console.log('✅ Converted to action:', action);
      return action;
    }
    
    // If no function call, check if there's content (shouldn't happen with function calling)
    if (message?.content) {
      console.warn('⚠️ Received content instead of function call:', message.content);
      // Try to parse as JSON action (fallback)
      try {
        const parsed = JSON.parse(message.content);
        if (parsed.type) {
          return {
            type: parsed.type,
            params: parsed.params || {},
            confidence: parsed.confidence || 0.5
          };
        }
      } catch (e) {
        // Not JSON, return unknown
      }
    }
    
    // No function call and no valid content - return unknown
    console.warn('⚠️ No function call or valid content received');
    return {
      type: 'UNKNOWN',
      params: {},
      confidence: 0.0,
      reasoning: 'No function call was made by the model'
    };
    
  } catch (error: any) {
    console.error('❌ Error calling OpenAI API:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      name: error instanceof Error ? error.name : 'Unknown',
      stack: error instanceof Error ? error.stack : undefined,
      status: error?.status,
      statusText: error?.statusText,
      code: error?.code
    });
    
    // Return unknown action on error
    return {
      type: 'UNKNOWN',
      params: {},
      confidence: 0.0
    };
  }
}
