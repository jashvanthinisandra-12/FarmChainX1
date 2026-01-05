import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-farmer-layout',
  templateUrl: './farmer-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule, CommonModule]
})
export class FarmerLayoutComponent {
  assistantOpen = false;

openAssistant() {
  this.assistantOpen = true;
}

closeAssistant = () => {
  this.assistantOpen = false;
};

  authService = inject(AuthService);
  currentUser = this.authService.currentUser;

  logout() {
    this.authService.signOut();
  }
}
