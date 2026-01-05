import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DataService } from '../../../services/data.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule]
})
export class OrdersComponent {
  dataService = inject(DataService);
  authService = inject(AuthService);
  router = inject(Router);

  currentUser = this.authService.currentUser;
  
  myOrders = computed(() => {
    const orders = this.dataService.consumerOrders().filter(o => o.consumerId === this.currentUser()?.id);
    const batches = this.dataService.batches();

    return orders.map(order => {
      const batchDetails = batches.find(b => b.id === order.batchId);
      const totalCost = batchDetails ? (order.quantityOrdered * batchDetails.costPerUnit) * 1.10 : 0; // includes 10% delivery
      return {
        ...order,
        batchDetails,
        totalCost,
      };
    }).sort((a,b) => b.id.localeCompare(a.id)); // Show newest first
  });
  
  viewTraceability(orderId: string, batchId: string) {
    this.router.navigate(['/consumer/track'], { queryParams: { batchId, orderId } });
  }
}
