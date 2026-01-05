import { Component, ChangeDetectionStrategy, inject, OnInit, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';
import { DistributorProfile } from '../../../models/user.model';

@Component({
  selector: 'app-distributor-profile',
  templateUrl: './distributor-profile.component.html',
  styles: [`
    .form-label { @apply block text-sm font-medium text-gray-700; }
    .form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500; }
    .button-style { @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CommonModule]
})
export class DistributorProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  savedProfile = computed(() => this.dataService.getDistributorProfile(this.currentUser()?.id!));

  profileForm = this.fb.group({
    companyName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    alternatePhone: [''],
    warehouseAddress: ['', Validators.required],
    country: ['', Validators.required],
    state: ['', Validators.required],
    city: ['', Validators.required],
    pincode: ['', Validators.required],
    licenseNumber: ['', Validators.required],
  });
  
  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    const profile = this.savedProfile();
    if (profile) {
      this.profileForm.patchValue(profile);
    }
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      return;
    }

    const profileData: DistributorProfile = {
      userId: this.currentUser()!.id,
      ...this.profileForm.value as Omit<DistributorProfile, 'userId'>
    };

    this.dataService.updateDistributorProfile(profileData);
    alert('Profile updated successfully!');
  }
}
