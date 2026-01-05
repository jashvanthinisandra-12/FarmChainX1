import { Component, ChangeDetectionStrategy, inject, computed, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';

@Component({
  selector: 'app-farmer-crops',
  templateUrl: './farmer-crops.component.html',
  styles: [`
    .form-label { @apply block text-sm font-medium text-gray-700; }
    .form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500; }
    .button-style { @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CommonModule]
})
export class FarmerCropsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  farmerCrops = computed(() => this.dataService.crops().filter(c => c.farmerId === this.currentUser()?.id));
  farmerProfile = computed(() => this.dataService.farmerProfiles().find(p => p.userId === this.currentUser()?.id));

  cropForm = this.fb.group({
    cropName: ['', Validators.required],
    category: ['Grain' as const, Validators.required],
    season: ['Rainy' as const, Validators.required],
    status: ['Planted' as const, Validators.required],
    fieldLocation: ['', Validators.required],
    area: [0, [Validators.required, Validators.min(0.1)]],
    areaUnit: ['Acres' as const, Validators.required],
    farmer: [{ value: '', disabled: true }, Validators.required],
  });

  ngOnInit() {
    this.cropForm.get('farmer')?.setValue(this.currentUser()?.username || '');
  }

  onSubmit() {
    if (this.cropForm.invalid) {
      return;
    }

    const formValue = this.cropForm.getRawValue();

    this.dataService.addCrop({
      farmerId: this.currentUser()!.id,
      farmerName: this.farmerProfile()?.farmerName || this.currentUser()!.username,
      cropName: formValue.cropName!,
      category: formValue.category!,
      season: formValue.season!,
      status: formValue.status!,
      fieldLocation: formValue.fieldLocation!,
      area: formValue.area!,
      areaUnit: formValue.areaUnit!,
    });

    alert('Crop added successfully!');
    this.cropForm.reset({
      category: 'Grain',
      season: 'Rainy',
      status: 'Planted',
      areaUnit: 'Acres',
      farmer: this.currentUser()?.username || ''
    });
  }
}
