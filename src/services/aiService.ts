/**
 * AI Service - Frontend service for AI query interpretation
 * Now uses secure backend API instead of direct OpenAI calls
 */

import { apiPost } from './apiClient';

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

/**
 * Interpret query using backend API (secure) with conversation history
 */
export async function interpretQueryWithAI(
  query: string,
  conversationHistory: ConversationMessage[] = []
): Promise<AIActionResponse> {
  try {
    console.log('🔍 Calling backend AI API with query:', query, 'history:', conversationHistory.length);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    console.log('📡 API URL:', apiUrl);
    
    const response = await apiPost<{ success: boolean; action: AIActionResponse }>('/api/ai/query', {
      query,
      conversationHistory
    });
    
    console.log('📥 Backend AI API response:', response);
    
    if (response.success && response.action) {
      console.log('✅ AI action parsed:', {
        type: response.action.type,
        params: response.action.params,
        confidence: response.action.confidence
      });
      return response.action;
    }
    
    console.warn('⚠️ Invalid response format:', response);
    throw new Error('Invalid response from backend API');
  } catch (error) {
    console.error('❌ Error calling backend AI API:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : 'Unknown'
    });
    
    // Return unknown action on error
    return {
      type: 'UNKNOWN',
      params: {},
      confidence: 0.0
    };
  }
}

/**
 * Check if backend API is configured and available
 */
export async function isAIConfigured(): Promise<boolean> {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    
    // Check if backend API is reachable
    const response = await fetch(`${apiUrl}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(2000) // 2 second timeout
    });
    
    if (response.ok) {
      return true;
    }
    
    return false;
  } catch (error) {
    console.warn('Backend API not available:', error);
    return false;
  }
}

