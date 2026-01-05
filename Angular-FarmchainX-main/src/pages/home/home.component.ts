import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule]
})
export class HomeComponent implements OnInit {
  authService = inject(AuthService);

  ngOnInit() {
    // If user is already logged in, redirect them to their dashboard
    if (this.authService.isLoggedIn()) {
      this.authService.navigateToDashboard(this.authService.currentRole()!);
    }
  }
}
