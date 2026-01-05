import { Component, ChangeDetectionStrategy, inject, computed, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';

@Component({
  selector: 'app-farmer-batches',
  templateUrl: './farmer-batches.component.html',
  styles: [`
    .form-label { @apply block text-sm font-medium text-gray-700; }
    .form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500; }
    .button-style { @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CommonModule]
})
export class FarmerBatchesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  farmerCrops = computed(() => this.dataService.crops().filter(c => c.farmerId === this.currentUser()?.id));
  farmerBatches = computed(() => this.dataService.batches().filter(b => b.farmerId === this.currentUser()?.id));
  farmerProfile = computed(() => this.dataService.farmerProfiles().find(p => p.userId === this.currentUser()?.id));

  batchForm = this.fb.group({
    cropId: ['', Validators.required],
    farmer: [{ value: '', disabled: true }, Validators.required],
    quantity: [0, [Validators.required, Validators.min(1)]],
    unit: ['kg' as const, Validators.required],
    costPerUnit: [0, [Validators.required, Validators.min(0)]],
    harvestDate: ['', Validators.required],
    pesticideName: ['', Validators.required],
    pesticideType: ['Organic' as const, Validators.required],
    cropImage: [''],
  });

  ngOnInit() {
    this.batchForm.get('farmer')?.setValue(this.currentUser()?.username || '');
  }

  onFileChange(event: Event) {
    const reader = new FileReader();
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      const file = input.files[0];
      reader.onload = () => {
        this.batchForm.patchValue({ cropImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (this.batchForm.invalid) {
      return;
    }
    const formValue = this.batchForm.getRawValue();
    const selectedCrop = this.farmerCrops().find(c => c.id === formValue.cropId);

    if (!selectedCrop) {
        alert('Selected crop not found!');
        return;
    }

    this.dataService.addBatch({
      cropId: formValue.cropId!,
      cropName: selectedCrop.cropName,
      farmerId: this.currentUser()!.id,
      farmerName: this.farmerProfile()?.farmerName || this.currentUser()!.username,
      quantity: formValue.quantity!,
      unit: formValue.unit!,
      costPerUnit: formValue.costPerUnit!,
      harvestDate: formValue.harvestDate!,
      pesticideName: formValue.pesticideName!,
      pesticideType: formValue.pesticideType!,
      cropImage: formValue.cropImage!,
    });
    
    alert('Batch created successfully!');
    this.batchForm.reset({
        unit: 'kg',
        pesticideType: 'Organic',
        farmer: this.currentUser()?.username || '',
    });
  }
}
