export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: ChatRole;
  content: string;
  timestamp?: number;
}

export interface SavedChat {
  id: number;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
  messageCount: number;
}
