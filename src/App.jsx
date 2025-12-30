import { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import LoadingIndicator from './components/LoadingIndicator';
import ChatInput from './components/ChatInput';

function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Get API key from environment variable
    const key = import.meta.env.VITE_GROQ_API_KEY;
    
    if (key && key !== 'your_api_key_here') {
      setApiKey(key);
      setMessages([
        {
          role: 'assistant',
          content: `Hi! 👋 I'm your AI assistant powered by Groq.\n\nI can help you with:\n• Answering questions\n• Writing and editing\n• Brainstorming ideas\n• Coding help\n• And much more!\n\nWhat would you like to talk about?`
        }
      ]);
    } else {
      setMessages([
        {
          role: 'system',
          content: '⚠️ API Key not found! Please add your Groq API key to the .env file:\n\nVITE_GROQ_API_KEY=your_key_here\n\nThen restart the dev server (npm run dev)'
        }
      ]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const callGroqAPI = async (userMessage) => {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile', // Fast and good quality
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
    if (!apiKey || apiKey === 'your_api_key_here') {
      setMessages(prev => [...prev, {
        role: 'system',
        content: '❌ Please add your Groq API key to the .env file first!'
      }]);
      return;
    }

    const userMessage = { role: 'user', content: messageText };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const aiResponse = await callGroqAPI(messageText);
      const aiMessage = { role: 'assistant', content: aiResponse };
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
    setMessages([
      {
        role: 'assistant',
        content: 'Chat cleared! What would you like to talk about?'
      }
    ]);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      <Header aiReady={!!apiKey} onClearChat={handleClearChat} />

      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto">
          {messages.map((message, index) => (
            <ChatMessage key={index} message={message} />
          ))}
          
          {loading && <LoadingIndicator />}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      <ChatInput 
        onSendMessage={handleSendMessage}
        disabled={!apiKey || apiKey === 'your_api_key_here'}
        loading={loading}
      />

      <div className="bg-gray-50 border-t border-gray-200 py-2 px-4">
        <p className="text-xs text-gray-500 text-center">
          Powered by Groq • Fast AI responses • Built with React + Vite
        </p>
      </div>
    </div>
  );
}

export default App;