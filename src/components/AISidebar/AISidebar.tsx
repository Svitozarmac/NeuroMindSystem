/**
 * AISidebar Component - Natural language interface for dashboard
 * Left side collapsible sidebar with chat interface
 */

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Minimize2 } from 'lucide-react';
import ChatMessage from './ChatMessage';
import { interpretQuery } from '../../utils/queryInterpreter';
import { executeAction } from '../../utils/actionMapper';
import type { DashboardActions } from '../../utils/actionMapper';
import { isAIConfigured } from '../../services/aiService';
import type { ConversationMessage } from '../../services/aiService';
import { diagnoseEnvironmentVariables } from '../../utils/envDiagnostics';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  error?: boolean;
}

interface AISidebarProps {
  dashboardActions: DashboardActions;
}

const AISidebar = ({ dashboardActions }: AISidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I can help you navigate the dashboard. Try saying:\n• "Show live studies"\n• "Clear all filters"\n• "Search for Pfizer"\n• "Toggle usage comparison"',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Check if AI is configured (async check)
  const [aiConfigured, setAiConfigured] = useState(false);
  
  // Conversation history for AI context
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  
  // Track pending clarification
  const [pendingClarification, setPendingClarification] = useState<{
    originalQuery: string;
    actionType?: string;
  } | null>(null);
  
  useEffect(() => {
    isAIConfigured().then(setAiConfigured);
  }, []);
  
  // Run diagnostics on mount (only once)
  useEffect(() => {
    if (!aiConfigured) {
      console.log('Running environment diagnostics...');
      diagnoseEnvironmentVariables();
    }
  }, [aiConfigured]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  // Focus input when sidebar opens
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  const addMessage = (role: 'user' | 'assistant', content: string, error?: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date(),
      error
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSend = async () => {
    const query = inputValue.trim();
    if (!query || isProcessing) return;

    // If there's a pending clarification, treat this as a follow-up response
    if (pendingClarification) {
      // Add user's clarification response to history
      const userMessage: ConversationMessage = { role: 'user', content: query };
      const updatedHistory = [...conversationHistory, userMessage];
      setConversationHistory(updatedHistory);
      
      addMessage('user', query);
      setInputValue('');
      setPendingClarification(null);
      setIsProcessing(true);
      
      try {
        // The AI will use conversation history to understand the context
        const action = await interpretQuery(query, updatedHistory);
        const result = executeAction(action, dashboardActions);
        
        // Add assistant response to history
        const assistantMessage: ConversationMessage = { 
          role: 'assistant', 
          content: result.message 
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        
        if (result.success) {
          addMessage('assistant', result.message);
          // If this response also requires clarification, track it
          if (result.requiresClarification) {
            setPendingClarification({
              originalQuery: query,
              actionType: action.type
            });
          }
        } else {
          addMessage('assistant', result.message, true);
        }
      } catch (error) {
        console.error('Error processing clarification response:', error);
        addMessage(
          'assistant',
          `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          true
        );
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // Normal flow: add user message to history
    const userMessage: ConversationMessage = { role: 'user', content: query };
    const updatedHistory = [...conversationHistory, userMessage];
    setConversationHistory(updatedHistory);
    
    addMessage('user', query);
    setInputValue('');
    setIsProcessing(true);

    try {
      // Interpret query with conversation history
      const action = await interpretQuery(query, updatedHistory);
      
      // Execute action
      const result = executeAction(action, dashboardActions);
      
      // Add assistant response to history
      const assistantMessage: ConversationMessage = { 
        role: 'assistant', 
        content: result.message 
      };
      setConversationHistory(prev => [...prev, assistantMessage]);
      
      if (result.success) {
        addMessage('assistant', result.message);
        
        // If this requires clarification, track it
        if (result.requiresClarification) {
          setPendingClarification({
            originalQuery: query,
            actionType: action.type
          });
        }
      } else {
        addMessage('assistant', result.message, true);
      }
    } catch (error) {
      console.error('Error processing query:', error);
      addMessage(
        'assistant',
        `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        true
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: 'Chat cleared. How can I help you?',
        timestamp: new Date()
      }
    ]);
    // Clear conversation history and pending clarification
    setConversationHistory([]);
    setPendingClarification(null);
  };

  // Floating button when closed
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed left-4 bottom-4 z-50 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-all duration-200 hover:scale-110"
        aria-label="Open AI Assistant"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    );
  }

  // Minimized view
  if (isMinimized) {
    return (
      <div className="fixed left-4 bottom-4 z-50 bg-white border border-gray-300 rounded-lg shadow-lg">
        <div className="flex items-center justify-between p-2 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700">AI Assistant</h3>
          <div className="flex space-x-1">
            <button
              onClick={() => setIsMinimized(false)}
              className="p-1 hover:bg-gray-100 rounded"
              aria-label="Expand"
            >
              <Minimize2 className="h-4 w-4 text-gray-600" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-gray-100 rounded"
              aria-label="Close"
            >
              <X className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Full sidebar view
  return (
    <div className="fixed left-0 top-0 bottom-0 w-96 bg-white border-r border-gray-300 shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-blue-50">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center">
          <MessageCircle className="h-5 w-5 mr-2 text-blue-600" />
          AI Assistant
        </h2>
        <div className="flex space-x-2">
          {!aiConfigured && (
            <span className="text-xs text-red-600 px-2 py-1 bg-red-100 rounded">
              API Key Missing
            </span>
          )}
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1 hover:bg-gray-200 rounded"
            aria-label="Minimize"
          >
            <Minimize2 className="h-5 w-5 text-gray-600" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-gray-200 rounded"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.map(message => (
          <ChatMessage
            key={message.id}
            role={message.role}
            content={message.content}
            timestamp={message.timestamp}
            error={message.error}
          />
        ))}
        {isProcessing && (
          <ChatMessage
            role="assistant"
            content=""
            timestamp={new Date()}
            isLoading={true}
          />
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Warning if AI not configured */}
      {!aiConfigured && (
        <div className="px-4 py-2 bg-yellow-50 border-t border-yellow-200">
          <p className="text-xs text-yellow-800">
            ⚠️ OpenAI API key not configured. Pattern matching will work, but AI features are disabled.
          </p>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex space-x-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything... (e.g., 'show live studies')"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            disabled={isProcessing}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isProcessing}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-between mt-2">
          <button
            onClick={handleClearChat}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            Clear chat
          </button>
          <p className="text-xs text-gray-500">
            Press Enter to send
          </p>
        </div>
      </div>
    </div>
  );
};

export default AISidebar;

