import { Component, ChangeDetectionStrategy, inject, computed, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';

@Component({
  selector: 'app-farmer-trace',
  templateUrl: './farmer-trace.component.html',
  styles: [`
    .form-label { @apply block text-sm font-medium text-gray-700; }
    .form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500; }
    .button-style { @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CommonModule]
})
export class FarmerTraceComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  farmerBatches = computed(() => this.dataService.batches().filter(b => b.farmerId === this.currentUser()?.id));
  farmerTraceRecords = computed(() => this.dataService.traceRecords().filter(t => t.farmerId === this.currentUser()?.id));

  traceForm = this.fb.group({
    batchId: ['', Validators.required],
    farmer: [{ value: '', disabled: true }, Validators.required],
    eventType: ['Transport' as const, Validators.required],
    quantity: [0, [Validators.required, Validators.min(0.1)]],
    unit: ['kg' as const, Validators.required],
    costPerUnit: [0, [Validators.required, Validators.min(0)]],
    location: ['', Validators.required],
    handledBy: ['', Validators.required],
    distributorId: [''],
  });

  ngOnInit() {
    this.traceForm.get('farmer')?.setValue(this.currentUser()?.username || '');
  }

  onSubmit() {
    if (this.traceForm.invalid) {
      return;
    }

    const formValue = this.traceForm.getRawValue();

    this.dataService.addTraceRecord({
      batchId: formValue.batchId!,
      farmerId: this.currentUser()!.id,
      eventType: formValue.eventType!,
      quantity: formValue.quantity!,
      unit: formValue.unit!,
      costPerUnit: formValue.costPerUnit!,
      location: formValue.location!,
      handledBy: formValue.handledBy!,
      distributorId: formValue.distributorId || undefined,
    });

    alert('Trace record added successfully!');
    this.traceForm.reset({
      eventType: 'Transport',
      unit: 'kg',
      farmer: this.currentUser()?.username || ''
    });
  }
}
