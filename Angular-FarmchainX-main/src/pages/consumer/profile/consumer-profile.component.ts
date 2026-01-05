import { Component, ChangeDetectionStrategy, inject, OnInit, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';
import { ConsumerProfile } from '../../../models/user.model';

@Component({
  selector: 'app-consumer-profile',
  templateUrl: './consumer-profile.component.html',
  styles: [`
    .form-label { @apply block text-sm font-medium text-gray-700; }
    .form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500; }
    .button-style { @apply border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CommonModule]
})
export class ConsumerProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  savedProfile = computed(() => this.dataService.getConsumerProfile(this.currentUser()?.id!));
  
  profileForm = this.fb.group({
    fullName: ['', Validators.required],
    email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    dob: [''],
    gender: ['Male' as const],
    country: ['', Validators.required],
    state: ['', Validators.required],
    city: ['', Validators.required],
    defaultDeliveryAddress: ['', Validators.required],
  });

  ngOnInit() {
    this.profileForm.get('email')?.setValue(this.currentUser()?.email || '');
    this.loadProfile();
  }
  
  loadProfile() {
    const profile = this.savedProfile();
    if (profile) {
      this.profileForm.patchValue(profile as unknown as any);
    }
  }
  
  onSubmit() {
    if (this.profileForm.invalid) {
      return;
    }
    const formValue = this.profileForm.getRawValue();
    const profileData: ConsumerProfile = {
      userId: this.currentUser()!.id,
      fullName: formValue.fullName!,
      email: formValue.email!,
      phone: formValue.phone!,
      dob: formValue.dob!,
      gender: formValue.gender!,
      country: formValue.country!,
      state: formValue.state!,
      city: formValue.city!,
      defaultDeliveryAddress: formValue.defaultDeliveryAddress!,
    };
    
    this.dataService.updateConsumerProfile(profileData);
    alert('Profile updated successfully!');
  }
}
