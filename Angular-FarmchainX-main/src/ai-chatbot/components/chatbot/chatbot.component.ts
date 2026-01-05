
import { Component, Input, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from './chat.service';
import { VoiceService } from './voice.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit {
  @Input() role!: string;
  @Input() userId!: string;

  open = false;
  input = '';

  @ViewChild('end') endRef!: ElementRef<HTMLDivElement>;

  constructor(
    public chat: ChatService,
    public voice: VoiceService
  ) {}

  ngOnInit(): void {
    if (this.userId) this.chat.load(this.userId);
  }

  toggle() {
    this.open = !this.open;
  }

  setVoiceInput(text: string) {
    this.input = text;
  }

  startVoice() {
    this.voice.start((text: string) => {
      this.setVoiceInput(text);
    });
  }
onVoiceResult(text: string) {
  this.input = text;
}
  async send() {
    const message = this.input.trim();
    if (!message) return;

    this.input = '';
    try {
      const aiResponse = await this.chat.sendMessage(message, this.role);
      this.chat.save(this.userId);
      this.voice.speak(aiResponse);

      setTimeout(() => {
        this.endRef?.nativeElement.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  }
}
