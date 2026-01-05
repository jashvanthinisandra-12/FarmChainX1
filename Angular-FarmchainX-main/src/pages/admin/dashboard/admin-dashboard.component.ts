import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent {
  authService = inject(AuthService);
  dataService = inject(DataService);

  private allUsers = this.authService.getAllUsers();

  totalFarmers = computed(() => this.allUsers().filter(u => u.role === 'Farmer').length);
  totalDistributors = computed(() => this.allUsers().filter(u => u.role === 'Distributor').length);
  totalConsumers = computed(() => this.allUsers().filter(u => u.role === 'Consumer').length);
  totalTraceRecords = computed(() => this.dataService.traceRecords().length);
}
