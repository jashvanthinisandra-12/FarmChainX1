import { Injectable, signal } from '@angular/core';
import { ChatMessage } from '../../../models/chat-message.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  messages = signal<ChatMessage[]>([]);
  typing = signal(false);
  streamingText = signal('');

  load(userId: string) {
    const saved = localStorage.getItem(`chat_${userId}`);
    this.messages.set(saved ? JSON.parse(saved) : []);
  }

  save(userId: string) {
    localStorage.setItem(`chat_${userId}`, JSON.stringify(this.messages()));
  }

  async sendMessage(text: string, role: string) {
    this.messages.update(m => [...m, { sender: 'user', text }]);
    this.typing.set(true);

    try {
      const res = await fetch('http://localhost:8080/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, role })
      });

      const aiText = await res.text();

      // empty AI bubble
      this.messages.update(m => [...m, { sender: 'ai', text: '' }]);

      await this.streamText(aiText);

      // replace last bubble
      this.messages.update(m => {
        const copy = [...m];
        copy[copy.length - 1] = { sender: 'ai', text: aiText };
        return copy;
      });

      return aiText;
    } catch {
      this.messages.update(m => [
        ...m,
        { sender: 'ai', text: 'AI service unavailable.' }
      ]);
      return '';
    } finally {
      this.typing.set(false);
      this.streamingText.set('');
    }
  }

  private streamText(text: string) {
    return new Promise<void>(resolve => {
      const words = text.split(' ');
      let i = 0;
      this.streamingText.set('');

      const interval = setInterval(() => {
        this.streamingText.update(t =>
          t ? t + ' ' + words[i] : words[i]
        );
        i++;
        if (i >= words.length) {
          clearInterval(interval);
          resolve();
        }
      }, 80);
    });
  }
}
