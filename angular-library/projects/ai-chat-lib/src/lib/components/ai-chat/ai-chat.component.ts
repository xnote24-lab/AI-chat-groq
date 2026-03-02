import { Component, Input, OnInit } from '@angular/core';
import { ChatMessage, SavedChat } from '../../models/chat-message.model';
import { GroqChatService } from '../../services/groq-chat.service';

@Component({
  selector: 'groq-ai-chat',
  templateUrl: './ai-chat.component.html',
  styleUrls: ['./ai-chat.component.css']
})
export class AiChatComponent implements OnInit {
  @Input() apiKey = '';
  @Input() title = 'AI Chat Assistant';

  messages: ChatMessage[] = [];
  savedChats: SavedChat[] = [];
  loading = false;
  showHistory = false;
  draft = '';
  error = '';

  constructor(private readonly groqChatService: GroqChatService) {}

  ngOnInit(): void {
    this.loadFromStorage();
  }

  async sendMessage(): Promise<void> {
    if (!this.draft.trim() || this.loading) return;

    if (!this.apiKey) {
      this.messages = [...this.messages, { role: 'system', content: '❌ Please provide a valid Groq API key.' }];
      return;
    }

    const messageText = this.draft.trim();
    this.messages = [...this.messages, { role: 'user', content: messageText, timestamp: Date.now() }];
    this.draft = '';
    this.loading = true;
    this.error = '';

    try {
      const aiResponse = await this.groqChatService.complete(this.apiKey, messageText, this.messages);
      this.messages = [...this.messages, { role: 'assistant', content: aiResponse, timestamp: Date.now() }];
      this.persistMessages();
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Request failed';
      this.messages = [
        ...this.messages,
        { role: 'system', content: `❌ Error: ${this.error}\n\nPossible issues:\n• Invalid API key\n• Rate limit exceeded\n• Network issue` }
      ];
    } finally {
      this.loading = false;
    }
  }

  clearChat(): void {
    if (this.messages.length <= 1) return;
    this.saveCurrentChat();
    this.messages = [this.getWelcomeMessage()];
    localStorage.removeItem('chatMessages');
  }

  saveCurrentChat(): void {
    if (this.messages.length <= 1) return;

    const chat: SavedChat = {
      id: Date.now(),
      title: this.generateChatTitle(this.messages),
      messages: this.messages,
      timestamp: Date.now(),
      messageCount: this.messages.filter((m) => m.role !== 'system').length
    };

    this.savedChats = [chat, ...this.savedChats.slice(0, 9)];
    localStorage.setItem('savedChatsList', JSON.stringify(this.savedChats));
  }

  loadChat(chat: SavedChat): void {
    this.messages = chat.messages;
    this.showHistory = false;
    this.persistMessages();
  }

  deleteSavedChat(chatId: number): void {
    this.savedChats = this.savedChats.filter((chat) => chat.id !== chatId);
    localStorage.setItem('savedChatsList', JSON.stringify(this.savedChats));
  }

  exportChat(): void {
    const output = this.messages
      .filter((m) => m.role !== 'system')
      .map((m) => `[${m.timestamp ? new Date(m.timestamp).toLocaleString() : ''}] ${m.role === 'user' ? 'You' : 'AI'}: ${m.content}`)
      .join('\n\n');

    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-export-${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  trackByChatId(_: number, chat: SavedChat): number {
    return chat.id;
  }

  private loadFromStorage(): void {
    const rawMessages = localStorage.getItem('chatMessages');
    const rawChats = localStorage.getItem('savedChatsList');

    if (rawMessages) {
      try {
        this.messages = JSON.parse(rawMessages) as ChatMessage[];
      } catch {
        this.messages = [this.getWelcomeMessage()];
      }
    } else {
      this.messages = [this.getWelcomeMessage()];
    }

    if (rawChats) {
      try {
        this.savedChats = JSON.parse(rawChats) as SavedChat[];
      } catch {
        this.savedChats = [];
      }
    }
  }

  private persistMessages(): void {
    localStorage.setItem('chatMessages', JSON.stringify(this.messages));
  }

  private getWelcomeMessage(): ChatMessage {
    return {
      role: 'assistant',
      content: "Hi! 👋 I'm your AI assistant powered by Groq. What would you like to talk about?"
    };
  }

  private generateChatTitle(messages: ChatMessage[]): string {
    const firstUserMessage = messages.find((m) => m.role === 'user');
    if (!firstUserMessage) return `Chat ${new Date().toLocaleDateString()}`;
    const cut = firstUserMessage.content.slice(0, 40);
    return cut.length < firstUserMessage.content.length ? `${cut}...` : cut;
  }
}
