import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class AdminUsersComponent {
  authService = inject(AuthService);

  private allUsers = this.authService.getAllUsers();
  
  farmers = computed(() => this.allUsers().filter(u => u.role === 'Farmer'));
  distributors = computed(() => this.allUsers().filter(u => u.role === 'Distributor'));
  consumers = computed(() => this.allUsers().filter(u => u.role === 'Consumer'));

  toggleBlock(userId: string) {
    this.authService.toggleUserBlock(userId);
  }

  removeUser(userId: string) {
    if (confirm('Are you sure you want to remove this user and all their data?')) {
      this.authService.removeUser(userId);
    }
  }
}
