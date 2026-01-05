import { Component, ChangeDetectionStrategy, inject, OnInit, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';
import { FarmerProfile } from '../../../models/user.model';

@Component({
  selector: 'app-farmer-profile',
  templateUrl: './farmer-profile.component.html',
  styles: [`
    .input-style {
      @apply px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500;
    }
    .button-style {
      @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CommonModule]
})
export class FarmerProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  savedProfile = computed(() => this.dataService.getFarmerProfile(this.currentUser()?.id!));

  profileForm = this.fb.group({
    farmerName: ['', Validators.required],
    location: ['', Validators.required],
    phoneNumber: ['', Validators.required],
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

    const profileData: FarmerProfile = {
      userId: this.currentUser()!.id,
      ...this.profileForm.value as { farmerName: string, location: string, phoneNumber: string }
    };

    this.dataService.updateFarmerProfile(profileData);
    alert('Profile updated successfully!');
  }
}
