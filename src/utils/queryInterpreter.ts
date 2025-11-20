/**
 * Query Interpreter - Hybrid approach (Pattern Matching + AI)
 * 
 * 1. First tries pattern matching (free, instant)
 * 2. Falls back to AI if no pattern matches (uses free credits)
 */

import { matchQueryPattern } from './queryPatterns';
import { interpretQueryWithAI } from '../services/aiService';
import type { AIActionResponse, ConversationMessage } from '../services/aiService';

export interface InterpretedAction {
  type: string;
  params: Record<string, any>;
  confidence: number;
  method: 'pattern' | 'ai' | 'unknown';
  reasoning?: string;
}

/**
 * Interpret user query and return structured action
 */
export async function interpretQuery(
  query: string,
  conversationHistory: ConversationMessage[] = []
): Promise<InterpretedAction> {
  // Trim and normalize query
  const normalizedQuery = query.trim();
  
  if (!normalizedQuery || normalizedQuery.length === 0) {
    return {
      type: 'UNKNOWN',
      params: {},
      confidence: 0.0,
      method: 'unknown'
    };
  }
  
  // Step 1: Try pattern matching first (free, instant)
  // Skip pattern matching if we have conversation history (context might be needed)
  const patternMatch = conversationHistory.length === 0 ? matchQueryPattern(normalizedQuery) : null;
  
  if (patternMatch) {
    console.log('✅ Pattern match found:', patternMatch);
    return {
      ...patternMatch,
      method: 'pattern'
    };
  }
  
  // Step 2: Fall back to AI interpretation (uses API credits)
  console.log('🔍 No pattern match, using AI with history:', conversationHistory.length);
  const aiResponse: AIActionResponse = await interpretQueryWithAI(normalizedQuery, conversationHistory);
  
  console.log('🤖 AI Response received:', {
    type: aiResponse.type,
    confidence: aiResponse.confidence,
    params: aiResponse.params,
    reasoning: aiResponse.reasoning
  });
  
  if (aiResponse.type !== 'UNKNOWN' && aiResponse.confidence > 0.3) {
    console.log('✅ AI interpretation accepted:', aiResponse);
    return {
      ...aiResponse,
      method: 'ai'
    };
  }
  
  // Step 3: Unknown query
  console.log('❌ Could not interpret query - AI returned:', {
    type: aiResponse.type,
    confidence: aiResponse.confidence,
    reason: aiResponse.type === 'UNKNOWN' ? 'AI returned UNKNOWN' : `Confidence too low: ${aiResponse.confidence} (required: > 0.3)`
  });
  return {
    type: 'UNKNOWN',
    params: {},
    confidence: 0.0,
    method: 'unknown'
  };
}

/**
 * Get user-friendly message for action
 */
export function getActionMessage(action: InterpretedAction): string {
  switch (action.type) {
    case 'FILTER_BY_STATUS':
      return `Filtering by status: ${action.params.status}`;
    case 'FILTER_BY_CUSTOMER':
      return `Filtering by customer: ${action.params.customerName}`;
    case 'SEARCH':
      return `Searching for: ${action.params.term}`;
    case 'TOGGLE_USAGE_COMPARISON':
      return 'Toggling usage comparison view';
    case 'TOGGLE_SHOW_SELECTED_ONLY':
      return 'Toggling selected studies only view';
    case 'TOGGLE_FULLSCREEN':
      return 'Toggling fullscreen view';
    case 'CLEAR_FILTERS':
      return 'Clearing all filters';
    case 'SELECT_ALL':
      return 'Selecting all visible studies';
    case 'DESELECT_ALL':
      return 'Deselecting all studies';
    case 'EXPORT_SELECTED':
      return 'Exporting selected studies';
    case 'UNKNOWN':
      return 'I couldn\'t understand that query. Try: "show live studies", "clear filters", or "search for [term]"';
    default:
      return `Executing: ${action.type}`;
  }
}

