import {
  Component,
  ChangeDetectionStrategy,
  inject,
  computed,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';

import { ChatbotComponent } from '../../../ai-chatbot/components/chatbot/chatbot.component';
import { FarmerAIAssistantComponent } from '../../../ai-chatbot/components/chatbot/farmer-ai-assistant/farmer-ai-assistant.component';

@Component({
  selector: 'app-farmer-dashboard',
  standalone: true,
  templateUrl: './farmer-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ChatbotComponent,
    FarmerAIAssistantComponent
  ],
  
})
export class FarmerDashboardComponent {

  /* ================= AI ASSISTANT STATE ================= */

  assistantOpen = false;

  closeAssistant = () => {
    this.assistantOpen = false;
  };

  /* ================= SERVICES ================= */

  private authService = inject(AuthService);
  private dataService = inject(DataService);

  /* ================= CURRENT USER ================= */

  currentUser = this.authService.currentUser;

  /* ================= FARMER PROFILE ================= */

  private farmerProfile = computed(() =>
    this.dataService.farmerProfiles().find(
      p => p.userId === this.currentUser()?.id
    )
  );

  farmerName = computed(() =>
    this.farmerProfile()?.farmerName || this.currentUser()?.username
  );

  /* ================= FARMER DATA ================= */

  private farmerCrops = computed(() =>
    this.dataService.crops().filter(
      c => c.farmerId === this.currentUser()?.id
    )
  );

  private farmerBatches = computed(() =>
    this.dataService.batches().filter(
      b => b.farmerId === this.currentUser()?.id
    )
  );

  private farmerTraceRecords = computed(() =>
    this.dataService.traceRecords().filter(
      t => t.farmerId === this.currentUser()?.id
    )
  );

  /* ================= SUMMARY ================= */

  summary = computed(() => ({
    totalCrops: this.farmerCrops().length,
    totalBatches: this.farmerBatches().length,
    delivered: this.farmerTraceRecords()
      .filter(t => t.eventType === 'Delivered').length,
    inTransit: this.farmerTraceRecords()
      .filter(t => t.eventType === 'Transport').length,
  }));

  /* ================= PRODUCTION ================= */

  productionByCrop = computed(() => {
    const map = new Map<string, number>();

    this.farmerBatches().forEach(batch => {
      let qty = batch.quantity;

      if (batch.unit === 'g') qty /= 1000;
      if (batch.unit === 'tons') qty *= 1000;

      map.set(
        batch.cropName,
        (map.get(batch.cropName) || 0) + qty
      );
    });

    const total = Array.from(map.values()).reduce((a, b) => a + b, 0);
    if (!total) return [];

    return Array.from(map.entries())
      .map(([name, quantity]) => ({
        name,
        quantity,
        percentage: (quantity / total) * 100,
      }))
      .sort((a, b) => b.quantity - a.quantity);
  });

  /* ================= FARMING TYPE ================= */

  farmingTypeUsage = computed(() => {
    const map = new Map<string, number>();

    this.farmerBatches().forEach(b =>
      map.set(b.pesticideType, (map.get(b.pesticideType) || 0) + 1)
    );

    return Array.from(map.entries()).map(
      ([type, count]) => ({ type, count })
    );
  });

  /* ================= DISTRIBUTOR SEARCH ================= */

  searchTerm = signal('');
  allDistributors = this.dataService.distributorProfiles;

  filteredDistributors = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return [];

    return this.allDistributors().filter(d =>
      d.city.toLowerCase().includes(term) ||
      d.state.toLowerCase().includes(term) ||
      d.country.toLowerCase().includes(term)
    );
  });

  updateSearch(event: Event) {
    this.searchTerm.set(
      (event.target as HTMLInputElement).value
    );
  }
}
