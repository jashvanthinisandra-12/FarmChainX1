import { Injectable, signal, NgZone } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class VoiceService {
  recognition: any;

  listening = signal(false);
  voiceUsed = signal(false);

  constructor(private zone: NgZone) {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (SR) {
      this.recognition = new SR();
      this.recognition.lang = 'en-US';
      this.recognition.continuous = false;     // ✅ IMPORTANT
      this.recognition.interimResults = false; // ✅ IMPORTANT
    }
  }

  start(cb: (text: string) => void) {
    if (!this.recognition || this.listening()) return;

    this.listening.set(true);
    this.voiceUsed.set(true);

    this.recognition.start();

    this.recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;

      // ✅ ENTER ANGULAR ZONE (THIS FIXES UI UPDATE)
      this.zone.run(() => {
        cb(transcript.trim());
        this.stop();
      });
    };

    this.recognition.onerror = () => {
      this.zone.run(() => this.stop());
    };
  }

  stop() {
    if (!this.listening()) return;
    this.recognition.stop();
    this.listening.set(false);
  }

  speak(text: string) {
    if (!this.voiceUsed()) return;

    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);

    this.voiceUsed.set(false);
  }
}
