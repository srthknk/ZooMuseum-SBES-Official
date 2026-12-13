import React, { useState, useRef, useEffect } from 'react';
import { askBiologyQuestion } from '../services/aiChatService';
import { getTimestampIST, getCurrentDateIST } from '../utils/dateFormatter';

const BioMuseumAIChatbot = ({ isDark }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const messagesEndRef = useRef(null);
  const chatBoxRef = useRef(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    messagesEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [messages]);

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: getTimestampIST(),
          type: 'bot',
          text: 'Hello! I\'m your BioMuseum guide.',
          timestamp: getCurrentDateIST(),
          subtext: 'Curious about a species, habitat, or life-science topic? Ask away.'
        }
      ]);
    }
  }, [isOpen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim() || loading) return;

    const userMessage = inputValue.trim();
    
    // Add user message to chat
    const userMsg = {
      id: getTimestampIST(),
      type: 'user',
      text: userMessage,
      timestamp: getCurrentDateIST()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const result = await askBiologyQuestion(userMessage);
      
      if (result.success) {
        // Show cache indicator if using cached response
        const cacheIndicator = result.cached ? ' (cached answer)' : '';
        
        const botMessage = {
          id: getTimestampIST() + 1,
          type: 'bot',
          text: result.data.answer + cacheIndicator,
          timestamp: getCurrentDateIST(),
          organisms: result.data.related_organisms || [],
          suggestions: result.data.suggestions || [],
          confidence: result.data.confidence
        };
        setMessages(prev => [...prev, botMessage]);
        setConversationHistory(prev => [...prev, { user: userMessage, bot: result.data.answer }]);
      } else {
        // Show quota error differently
        const isQuotaError = result.isQuotaError;
        const errorMsg = {
          id: getTimestampIST() + 1,
          type: 'bot',
          text: (result.error || 'Failed to get response. Please try again!'),
          timestamp: getCurrentDateIST(),
          isError: true,
          isQuotaError: isQuotaError
        };
        setMessages(prev => [...prev, errorMsg]);
      }
    } catch (error) {
      const errorMsg = {
        id: getTimestampIST() + 1,
        type: 'bot',
        text: 'Something went wrong. Please try again in a moment.',
        timestamp: getCurrentDateIST(),
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (suggestion) => {
    setInputValue(suggestion);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const clearChat = () => {
    setMessages([
      {
        id: getTimestampIST(),
        type: 'bot',
        text: 'Hello! I\'m your BioMuseum guide. How can I help?',
        timestamp: getCurrentDateIST(),
        subtext: 'Curious about a species, habitat, or life-science topic? Ask away.'
      }
    ]);
    setConversationHistory([]);
  };

  return (
    <div className={`museum-chatbot ${isDark ? 'museum-chatbot-dark' : ''}`}>
      {/* Chatbot Bubble Button */}
      <button
        onClick={toggleChat}
        className={`chatbot-fab fixed bottom-6 right-6 z-40 ${isOpen ? 'chatbot-fab-open' : ''}`}
        title="Ask AI"
        aria-label={isOpen ? 'Close BioMuseum assistant' : 'Open BioMuseum assistant'}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <i className="fa-solid fa-times" aria-hidden="true"></i>
        ) : (
          <img
            src="https://res.cloudinary.com/doctorwebsite/image/upload/v1781178576/3b74220b-b26a-4ebe-9f37-7fae5546e877_l6dgoc.png" 
            alt="Zoological Museum Intelligence" 
            className="chatbot-fab-avatar"
          />
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          ref={chatBoxRef}
          className="chatbot-window fixed inset-0 sm:inset-auto bottom-0 sm:bottom-24 right-0 sm:right-6 z-50 flex flex-col overflow-hidden"
          role="dialog"
          aria-label="BioMuseum biology assistant"
          aria-modal="false"
        >
          {/* Header */}
          <div className="chatbot-header flex justify-between items-center flex-shrink-0">
            <div className="chatbot-brand flex items-center gap-3">
              <img 
                src="https://res.cloudinary.com/doctorwebsite/image/upload/v1781178576/3b74220b-b26a-4ebe-9f37-7fae5546e877_l6dgoc.png" 
                alt=""
                aria-hidden="true"
                className="chatbot-brand-avatar"
              />
              <div>
                <h3 className="font-bold">BioMuseum Guide</h3>
                <p className="chatbot-subtitle"><span className="chatbot-online-dot"></span>Ask about species & life science</p>
              </div>
            </div>
            <button
              onClick={toggleChat}
              className="chatbot-close-button ml-2 flex-shrink-0"
              title="Close"
              aria-label="Close chat"
            >
              <i className="fa-solid fa-times" aria-hidden="true"></i>
            </button>
          </div>

          {/* Messages Area */}
          <div className="chatbot-messages flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 sm:space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`chatbot-message-row flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`chatbot-message max-w-[85vw] sm:max-w-sm px-3 sm:px-4 py-2 sm:py-3 ${
                    message.type === 'user'
                      ? 'chatbot-message-user'
                      : message.isError
                      ? 'chatbot-message-error'
                      : 'chatbot-message-bot'
                  }`}
                >
                  {message.type !== 'user' && <span className="chatbot-message-avatar"><img className="site-logo-image" src="/favicon.png" alt="" /></span>}
                  <p className="chatbot-message-text text-xs sm:text-sm leading-relaxed break-words">{message.text}</p>
                  
                  {/* Organisms related to answer */}
                  {message.organisms && message.organisms.length > 0 && (
                    <div className="chatbot-related mt-2 sm:mt-3 pt-2 sm:pt-3">
                      <p className="text-xs sm:text-sm font-semibold mb-1 sm:mb-2"><i className="fa-solid fa-microscope mr-1" aria-hidden="true"></i>Related organisms:</p>
                      <div className="flex flex-wrap gap-1 sm:gap-2">
                        {message.organisms.map((org, idx) => (
                          <span key={idx} className="chatbot-organism-tag inline-block text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
                            {org}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="chatbot-suggestions mt-3 sm:mt-4 pt-2 sm:pt-3 space-y-1 sm:space-y-2">
                      <p className="text-xs sm:text-sm font-semibold"><i className="fa-solid fa-lightbulb mr-1" aria-hidden="true"></i>Keep exploring:</p>
                      {message.suggestions.map((sugg, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestion(sugg)}
                          className="chatbot-suggestion block w-full text-left text-xs sm:text-sm px-2 sm:px-3 py-1.5 sm:py-2 rounded font-medium"
                        >
                          • {sugg}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Subtext for welcome message */}
                  {message.subtext && (
                    <p className="chatbot-subtext text-xs sm:text-sm mt-2 sm:mt-3 leading-relaxed">{message.subtext}</p>
                  )}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="chatbot-message-row flex justify-start">
                <div className="chatbot-typing px-4 sm:px-5 py-3 sm:py-4">
                  <div className="flex gap-2 items-center">
                    <span></span><span></span><span></span>
                  </div>
                  <small>Thinking through it…</small>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="chatbot-composer flex-shrink-0">
            <form onSubmit={handleSendMessage} className="chatbot-form flex gap-2 sm:gap-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about an organism..."
                disabled={loading}
                className="chatbot-input flex-1 px-3 sm:px-4 py-2 sm:py-3"
                aria-label="Ask the BioMuseum guide a question"
              />
              <button
                type="submit"
                disabled={loading || !inputValue.trim()}
                className="chatbot-send-button px-3 sm:px-5 py-2 sm:py-3 flex-shrink-0"
                aria-label={loading ? 'Sending question' : 'Send question'}
              >
                {loading ? <i className="fa-solid fa-hourglass-end" aria-hidden="true"></i> : <i className="fa-solid fa-arrow-up" aria-hidden="true"></i>}
              </button>
            </form>
            
            {conversationHistory.length > 0 && (
              <button
                onClick={clearChat}
                className="chatbot-clear-button text-xs sm:text-sm mt-2 sm:mt-3 w-full py-1 sm:py-2 font-medium"
              >
                 Clear conversation
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default BioMuseumAIChatbot;
