import { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import LoadingIndicator from './components/LoadingIndicator';
import ChatInput from './components/ChatInput';
import { Trash2, Download, History } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [savedChats, setSavedChats] = useState([]);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Load API key and chat history from localStorage on mount
  useEffect(() => {
    // Load API key from environment
    const key = import.meta.env.VITE_GROQ_API_KEY;
    
    console.log('🔑 Loading API key:', key ? 'Found' : 'Not found');
    
    // FIXED: Simple check - if key exists and is not placeholder
    if (key && key !== 'your_api_key_here') {
      setApiKey(key);
      console.log('✅ API Key set successfully');
      
      // Load previous chat from localStorage
      const savedMessages = localStorage.getItem('chatMessages');
      if (savedMessages) {
        try {
          const parsedMessages = JSON.parse(savedMessages);
          setMessages(parsedMessages);
        } catch (error) {
          console.error('Error loading saved messages:', error);
          // If error, start with welcome message
          setMessages([getWelcomeMessage()]);
        }
      } else {
        // No saved messages, show welcome
        setMessages([getWelcomeMessage()]);
      }

      // Load saved chats list
      const savedChatsList = localStorage.getItem('savedChatsList');
      if (savedChatsList) {
        try {
          setSavedChats(JSON.parse(savedChatsList));
        } catch (error) {
          console.error('Error loading saved chats:', error);
        }
      }
    } else {
      console.log('❌ API Key not found');
      setMessages([
        {
          role: 'system',
          content: '⚠️ API Key not found! Please add your Groq API key to the .env file:\n\nVITE_GROQ_API_KEY=your_key_here\n\nThen restart the dev server (npm run dev)'
        }
      ]);
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0 && apiKey) {
      localStorage.setItem('chatMessages', JSON.stringify(messages));
    }
  }, [messages, apiKey]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const getWelcomeMessage = () => ({
    role: 'assistant',
    content: `Hi! 👋 I'm your AI assistant powered by Groq.\n\nI can help you with:\n• Answering questions\n• Writing and editing\n• Brainstorming ideas\n• Coding help\n• And much more!\n\nYour chat history is automatically saved. What would you like to talk about?`
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const callGroqAPI = async (userMessage) => {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful, friendly AI assistant. Be concise but informative.'
            },
            ...messages.filter(m => m.role !== 'system').map(m => ({
              role: m.role === 'assistant' ? 'assistant' : 'user',
              content: m.content
            })),
            {
              role: 'user',
              content: userMessage
            }
          ],
          temperature: 0.7,
          max_tokens: 1024,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'API request failed');
      }

      const data = await response.json();
      return data.choices[0].message.content;

    } catch (error) {
      console.error('Groq API Error:', error);
      throw error;
    }
  };

  const handleSendMessage = async (messageText) => {
    // FIXED: Simple check - if no API key
    if (!apiKey) {
      setMessages(prev => [...prev, {
        role: 'system',
        content: '❌ Please add your Groq API key to the .env file first!'
      }]);
      return;
    }

    const userMessage = { role: 'user', content: messageText, timestamp: Date.now() };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const aiResponse = await callGroqAPI(messageText);
      const aiMessage = { role: 'assistant', content: aiResponse, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'system',
        content: `❌ Error: ${error.message}\n\nPossible issues:\n• Invalid API key\n• Rate limit exceeded\n• Network connection\n• API service down`
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    if (messages.length <= 1) {
      return; // Don't clear if only welcome message
    }

    // Confirm before clearing
    if (window.confirm('Are you sure you want to clear this chat? This action cannot be undone.')) {
      // Save current chat before clearing
      handleSaveCurrentChat();
      
      // Clear and reset
      const welcomeMessage = getWelcomeMessage();
      setMessages([welcomeMessage]);
      localStorage.removeItem('chatMessages');
    }
  };

  const handleSaveCurrentChat = () => {
    if (messages.length <= 1) return; // Don't save if only welcome message

    const chatTitle = generateChatTitle(messages);
    const chatData = {
      id: Date.now(),
      title: chatTitle,
      messages: messages,
      timestamp: Date.now(),
      messageCount: messages.filter(m => m.role !== 'system').length
    };

    const updatedChats = [chatData, ...savedChats.slice(0, 9)]; // Keep only 10 most recent
    setSavedChats(updatedChats);
    localStorage.setItem('savedChatsList', JSON.stringify(updatedChats));
  };

  const generateChatTitle = (msgs) => {
    // Get first user message for title
    const firstUserMsg = msgs.find(m => m.role === 'user');
    if (firstUserMsg) {
      const title = firstUserMsg.content.substring(0, 40);
      return title.length < firstUserMsg.content.length ? title + '...' : title;
    }
    return `Chat ${new Date().toLocaleDateString()}`;
  };

  const handleLoadChat = (chatData) => {
    setMessages(chatData.messages);
    setShowHistory(false);
  };

  const handleDeleteSavedChat = (chatId) => {
    const updatedChats = savedChats.filter(chat => chat.id !== chatId);
    setSavedChats(updatedChats);
    localStorage.setItem('savedChatsList', JSON.stringify(updatedChats));
  };

  const handleExportChat = () => {
    const chatText = messages
      .filter(m => m.role !== 'system')
      .map(m => {
        const role = m.role === 'user' ? 'You' : 'AI';
        const timestamp = m.timestamp ? new Date(m.timestamp).toLocaleString() : '';
        return `[${timestamp}] ${role}: ${m.content}`;
      })
      .join('\n\n');

    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getMessageStats = () => {
    const userMessages = messages.filter(m => m.role === 'user').length;
    const aiMessages = messages.filter(m => m.role === 'assistant').length;
    return { userMessages, aiMessages, total: userMessages + aiMessages };
  };

  const stats = getMessageStats();

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <Header 
        aiReady={!!apiKey} 
        onClearChat={handleClearChat}
        onSaveChat={handleSaveCurrentChat}
        onShowHistory={() => setShowHistory(!showHistory)}
        onExportChat={handleExportChat}
        messageCount={stats.total}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat History Sidebar */}
        {showHistory && (
          <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Chat History</h2>
              <p className="text-xs text-gray-500 mt-1">
                {savedChats.length} saved conversation(s)
              </p>
            </div>
            <div className="p-4 space-y-3">
              {savedChats.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No saved chats yet</p>
                </div>
              ) : (
                savedChats.map(chat => (
                  <div
                    key={chat.id}
                    className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div 
                        className="flex-1 min-w-0"
                        onClick={() => handleLoadChat(chat)}
                      >
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {chat.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(chat.timestamp).toLocaleDateString()} • {chat.messageCount} messages
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSavedChat(chat.id);
                        }}
                        className="ml-2 p-1 hover:bg-red-100 rounded transition-colors"
                        title="Delete chat"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Messages Container */}
        <div 
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto p-4"
        >
          <div className="max-w-4xl mx-auto">
            {/* Message Count Info */}
            {stats.total > 0 && (
              <div className="mb-4 text-center">
                <span className="inline-block px-3 py-1 bg-white rounded-full text-xs text-gray-600 shadow-sm">
                  💬 {stats.userMessages} messages • 🤖 {stats.aiMessages} responses
                </span>
              </div>
            )}

            {/* Messages */}
            {messages.map((message, index) => (
              <ChatMessage key={index} message={message} />
            ))}
            
            {loading && <LoadingIndicator />}
            
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Input Area */}
      <ChatInput 
        onSendMessage={handleSendMessage}
        disabled={!apiKey}
        loading={loading}
      />

      {/* Footer Info */}
      <div className="bg-gray-50 border-t border-gray-200 py-2 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Powered by Groq • Messages auto-saved • Built with React + Vite
          </p>
          {messages.length > 1 && (
            <button
              onClick={handleExportChat}
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <Download className="w-3 h-3" />
              <span>Export Chat</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;