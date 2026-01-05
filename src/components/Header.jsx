import React from 'react';
import { Bot, Trash2, Save, History, Download } from 'lucide-react';

function Header({ aiReady, onClearChat, onSaveChat, onShowHistory, onExportChat, messageCount }) {
  return (
    <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Left: Logo & Status */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">AI Chat Assistant</h1>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${aiReady ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <p className="text-xs text-gray-600">
                {aiReady ? 'Powered by Groq' : 'API Key Required'}
              </p>
              {messageCount > 0 && (
                <span className="text-xs text-gray-400">• {messageCount} messages</span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onShowHistory}
            className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center space-x-2"
            title="Chat History"
          >
            <History className="w-4 h-4" />
            <span className="hidden sm:inline">History</span>
          </button>

          <button
            onClick={onSaveChat}
            className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center space-x-2"
            title="Save Current Chat"
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">Save</span>
          </button>

          <button
            onClick={onClearChat}
            className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center space-x-2"
            title="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Header;