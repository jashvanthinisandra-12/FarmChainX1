import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule]
})
export class SigninComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  // ✅ Initialize form with empty strings
  signinForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  ngOnInit() {
    // Redirect if already logged in
    if (this.authService.isLoggedIn()) {
      this.authService.navigateToDashboard(this.authService.currentRole()!);
    }
  }

  onSubmit() {
    if (this.signinForm.invalid) return;

    const { email, password } = this.signinForm.value;
    this.authService.signIn(email!, password!);
  }

  // Helpers for template validation messages
  get email() { return this.signinForm.get('email'); }
  get password() { return this.signinForm.get('password'); }
}
