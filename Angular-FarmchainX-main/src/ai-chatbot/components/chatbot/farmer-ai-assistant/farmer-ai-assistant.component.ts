import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { fetchCropInfo, formatCropInfo } from '../../../../services/ai.service';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-farmer-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './farmer-ai-assistant.component.html',
  styleUrls: ['./farmer-ai-assistant.component.css']
})
export class FarmerAIAssistantComponent implements OnInit {

  @Input() open = false;
  @Output() close = new EventEmitter<void>();

  input = '';
  messages: Message[] = [];
 
  closePopup() {
    this.close.emit();
  }

  land = {
    soil: '',
    area: '',
    unit: 'Acres',
    season: ''
  };

  crops = [
    '🌾 Paddy', '🌾 Wheat', '🌽 Maize', '🌿 Millet',
    '🍅 Tomato', '🥔 Potato', '🧅 Onion', '🍆 Brinjal'
  ];

  @ViewChild('chatEnd') chatEnd!: ElementRef;

  ngOnInit() {
    this.messages.push({
      sender: 'bot',
      text: 'Welcome! I can help you with crop details, seasons, pesticides and market prices. You can also enter land details for crop suggestions.'
    });
  }

  scrollBottom() {
    setTimeout(() => {
      this.chatEnd?.nativeElement.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  async ask() {
    if (!this.input.trim()) return;

    const question = this.input;
    this.input = '';

    this.messages.push({ sender: 'user', text: question });
    this.scrollBottom();

    const data = await fetchCropInfo(question.toLowerCase());
    const result = formatCropInfo(data);

    this.messages.push({
      sender: 'bot',
      text: result
        ? `${result.name} is grown during ${result.season}. ${result.cultivation}. Market price: ${result.marketPrice}.`
        : 'Sorry, crop information not found.'
    });

    this.scrollBottom();
  }

  selectCrop(crop: string) {
    this.input = crop.replace(/[^a-zA-Z]/g, '').toLowerCase();
  }

  submitLand() {
    this.messages.push(
      { sender: 'user', text: 'Submitted land details' },
      { sender: 'bot', text: 'Analyzing land details and preparing crop suggestions.' }
    );
    this.scrollBottom();
  }
}
