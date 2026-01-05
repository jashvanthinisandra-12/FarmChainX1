import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService } from '../../../services/data.service';
import { AuthService } from '../../../services/auth.service';
import { TraceRecord } from '../../../models/farm.model';

@Component({
  selector: 'app-distributor-traceability',
  templateUrl: './distributor-traceability.component.html',
  styles: [`
    .form-label { @apply block text-sm font-medium text-gray-700; }
    .form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500; }
    .button-style { @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule]
})
export class DistributorTraceabilityComponent implements OnInit {
  dataService = inject(DataService);
  authService = inject(AuthService);
  fb = inject(FormBuilder);
  
  currentUser = this.authService.currentUser;

  // Batch Tracking
  trackedBatchId = signal<string>('');
  traceHistory = signal<TraceRecord[]>([]);
  searchPerformed = signal<boolean>(false);

  // Add Trace Record Form
  traceForm = this.fb.group({
    batchId: ['', Validators.required],
    eventType: ['Warehouse In' as const, Validators.required],
    quantity: [0, [Validators.required, Validators.min(0.1)]],
    unit: ['kg' as const, Validators.required],
    location: ['', Validators.required],
    handledBy: [{value: '', disabled: true}, Validators.required],
  });

  assignedBatches = computed(() => {
    const distributorId = this.currentUser()?.id;
    const assignedBatchIds = [...new Set(this.dataService.traceRecords()
        .filter(record => record.distributorId === distributorId)
        .map(record => record.batchId))];
    return this.dataService.batches().filter(b => assignedBatchIds.includes(b.id));
  });
  
  ngOnInit() {
    const profile = this.dataService.distributorProfiles().find(p => p.userId === this.currentUser()?.id);
    this.traceForm.get('handledBy')?.setValue(profile?.companyName || this.currentUser()?.username || '');
  }

  onTraceSubmit() {
    if (this.traceForm.invalid) return;

    const formValue = this.traceForm.getRawValue();
    const batch = this.assignedBatches().find(b => b.id === formValue.batchId);
    if(!batch) return;

    this.dataService.addTraceRecord({
        batchId: formValue.batchId!,
        farmerId: batch.farmerId, // It's still the farmer's batch
        eventType: formValue.eventType!,
        quantity: formValue.quantity!,
        unit: formValue.unit!,
        costPerUnit: 0, // Cost is handled by farmer
        location: formValue.location!,
        handledBy: formValue.handledBy!,
        distributorId: this.currentUser()!.id,
    });
    
    alert('Trace record added successfully!');
    
    // Refresh the tracking view if the updated batch is currently being viewed
    if (this.trackedBatchId() === formValue.batchId) {
        this.trackBatch(formValue.batchId);
    }

    this.traceForm.reset({
        eventType: 'Warehouse In',
        unit: 'kg',
        handledBy: this.traceForm.get('handledBy')?.value
    });
  }

  trackBatch(batchId: string) {
    this.searchPerformed.set(true);
    if (!batchId) {
        this.traceHistory.set([]);
        this.trackedBatchId.set('');
        return;
    }
    const history = this.dataService.traceRecords()
      .filter(r => r.batchId === batchId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      
    this.traceHistory.set(history);
    this.trackedBatchId.set(batchId);
  }
}
