import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ChatMessage } from '../models/chat-message.model';

interface GroqResponse {
  choices: Array<{ message: { content: string } }>;
}

@Injectable({ providedIn: 'root' })
export class GroqChatService {
  private readonly endpoint = 'https://api.groq.com/openai/v1/chat/completions';

  constructor(private readonly http: HttpClient) {}

  async complete(apiKey: string, userMessage: string, history: ChatMessage[]): Promise<string> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    });

    const payload = {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful, friendly AI assistant. Be concise but informative.'
        },
        ...history
          .filter((item) => item.role !== 'system')
          .map((item) => ({
            role: item.role === 'assistant' ? 'assistant' : 'user',
            content: item.content
          })),
        {
          role: 'user',
          content: userMessage
        }
      ],
      temperature: 0.7,
      max_tokens: 1024
    };

    const response = await firstValueFrom(
      this.http.post<GroqResponse>(this.endpoint, payload, { headers })
    );

    return response.choices[0]?.message?.content ?? '';
  }
}
