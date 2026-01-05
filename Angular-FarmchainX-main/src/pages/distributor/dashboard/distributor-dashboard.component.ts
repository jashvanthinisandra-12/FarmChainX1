import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';
import { ConsumerOrder, OrderStatus } from '../../../models/farm.model';

@Component({
  selector: 'app-distributor-dashboard',
  templateUrl: './distributor-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class DistributorDashboardComponent {
  authService = inject(AuthService);
  dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  
  private distributorProfile = computed(() => this.dataService.distributorProfiles().find(p => p.userId === this.currentUser()?.id));
  distributorName = computed(() => this.distributorProfile()?.companyName || this.currentUser()?.username);

  // Summary counts are based on trace records where this distributor is involved
  private distributorTraceRecords = computed(() => this.dataService.traceRecords().filter(t => t.distributorId === this.currentUser()?.id));
  
  shipments = computed(() => {
    const distributorId = this.currentUser()?.id;
    if (!distributorId) return [];

    const allTraceRecords = this.dataService.traceRecords();
    const allBatches = this.dataService.batches();
    const allConsumerOrders = this.dataService.consumerOrders();

    const assignedBatchIds = [
      ...new Set(
        allTraceRecords
          .filter(record => record.distributorId === distributorId)
          .map(record => record.batchId)
      ),
    ];

    return assignedBatchIds.map(batchId => {
      const batch = allBatches.find(b => b.id === batchId);
      if (!batch) return null;

      const recordsForBatch = allTraceRecords
        .filter(r => r.batchId === batchId)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

      const latestRecord = recordsForBatch[0];

      const totalOrdered = allConsumerOrders
        .filter(o => o.batchId === batchId && o.status !== 'Rejected')
        .reduce((sum, o) => sum + o.quantityOrdered, 0);

      const availableQuantity = batch.quantity - totalOrdered;

      return {
        batchId: batch.id,
        crop: batch.cropName,
        farmer: batch.farmerName,
        location: latestRecord?.location || 'N/A',
        status: latestRecord?.eventType || 'Initial',
        quantity: batch.quantity,
        unit: batch.unit,
        costPerUnit: batch.costPerUnit,
        totalCost: batch.quantity * batch.costPerUnit,
        availableQty: availableQuantity,
        risk: 'Low', // Placeholder
      };
    }).filter((s): s is NonNullable<typeof s> => s !== null);
  });

  distributorOrders = computed(() => {
      const assignedBatchIds = this.shipments().map(s => s.batchId);
      return this.dataService.consumerOrders().filter(o => assignedBatchIds.includes(o.batchId));
  });

  summary = computed(() => {
    const records = this.distributorTraceRecords();
    const orders = this.distributorOrders();
    return {
      totalShipments: records.filter(r => r.eventType === 'Transport').length,
      activeShipments: records.filter(r => r.eventType === 'Transport' || r.eventType === 'Warehouse In').length - records.filter(r => r.eventType === 'Delivered').length,
      delivered: this.distributorOrders().filter(o => o.status === 'Delivered').length,
      pendingOrders: orders.filter(o => o.status === 'Pending').length
    }
  });
  
  updateOrderStatus(order: ConsumerOrder, event: Event) {
      const newStatus = (event.target as HTMLSelectElement).value as OrderStatus;
      const profile = this.distributorProfile();
      if (profile) {
        this.dataService.updateOrderStatusAndCreateTrace(order, newStatus, profile);
      } else {
        alert('Could not update status: distributor profile not found.');
      }
  }
}
