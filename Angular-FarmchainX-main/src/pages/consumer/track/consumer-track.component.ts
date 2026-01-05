import { Component, ChangeDetectionStrategy, inject, signal, OnInit, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DataService } from '../../../services/data.service';
import { TraceRecord } from '../../../models/farm.model';

@Component({
  selector: 'app-consumer-track',
  templateUrl: './consumer-track.component.html',
  styles: [`
    .form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500; }
    .button-style { @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class ConsumerTrackComponent implements OnInit {
  dataService = inject(DataService);
  route = inject(ActivatedRoute);

  trackedBatchId = signal<string>('');
  trackedOrderId = signal<string>('');
  traceHistory = signal<TraceRecord[]>([]);
  searchPerformed = signal<boolean>(false);
  batchInput = viewChild<ElementRef<HTMLInputElement>>('batchInput');

  constructor() {
    afterNextRender(() => {
        this.route.queryParams.subscribe(params => {
        const batchId = params['batchId'];
        const orderId = params['orderId'];
        if (batchId) {
            if (this.batchInput()) {
                this.batchInput()!.nativeElement.value = batchId;
            }
            this.trackBatch(batchId, orderId);
        }
        });
    });
  }

  ngOnInit() {
    // Handling query params in afterNextRender to ensure viewChild is ready.
  }

  trackBatch(batchId: string, orderId?: string) {
    this.searchPerformed.set(true);
    if (!batchId) {
      this.traceHistory.set([]);
      this.trackedBatchId.set('');
      this.trackedOrderId.set('');
      return;
    }
    const history = this.dataService.traceRecords()
      .filter(r => r.batchId === batchId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      
    this.traceHistory.set(history);
    this.trackedBatchId.set(batchId);
    this.trackedOrderId.set(orderId || '');
  }
}
