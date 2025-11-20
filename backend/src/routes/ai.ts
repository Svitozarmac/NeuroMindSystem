/**
 * AI Routes - Handle AI query interpretation
 */

import { Router, Request, Response } from 'express';
import { interpretQueryWithAI } from '../services/openai.js';

const router = Router();

/**
 * POST /api/ai/query
 * Interpret natural language query using AI with conversation history
 */
router.post('/query', async (req: Request, res: Response) => {
  try {
    const { query, conversationHistory } = req.body;
    
    console.log('📨 Received AI query request:', {
      query,
      historyLength: conversationHistory?.length || 0
    });
    
    // Validate input
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      console.warn('⚠️ Invalid query received:', query);
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Query is required and must be a non-empty string'
      });
    }
    
    // Validate conversation history format
    const validHistory = Array.isArray(conversationHistory) 
      ? conversationHistory.filter(msg => 
          msg && 
          typeof msg.role === 'string' && 
          typeof msg.content === 'string' &&
          (msg.role === 'user' || msg.role === 'assistant')
        )
      : [];
    
    // Interpret query using AI with conversation history
    console.log('🤖 Calling OpenAI service...');
    const action = await interpretQueryWithAI(query.trim(), validHistory);
    
    console.log('✅ OpenAI response:', {
      type: action.type,
      confidence: action.confidence,
      hasParams: !!action.params && Object.keys(action.params).length > 0
    });
    
    // Return structured action
    res.json({
      success: true,
      action
    });
    
  } catch (error) {
    console.error('❌ Error in AI query endpoint:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

export default router;

