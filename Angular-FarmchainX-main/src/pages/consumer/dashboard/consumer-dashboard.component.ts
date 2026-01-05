import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DataService } from '../../../services/data.service';
import { AuthService } from '../../../services/auth.service';
import { Batch } from '../../../models/farm.model';

type Category = 'All' | 'Grain' | 'Vegetable' | 'Fruit' | 'Dairy' | 'Pulses';

@Component({
  selector: 'app-consumer-dashboard',
  templateUrl: './consumer-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class ConsumerDashboardComponent {
  dataService = inject(DataService);
  authService = inject(AuthService);
  router = inject(Router);

  currentUser = this.authService.currentUser;
  userProfile = computed(() =>
    this.dataService.consumerProfiles().find((p) => p.userId === this.currentUser()?.id)
  );

  allBatches = this.dataService.batches;
  allCrops = this.dataService.crops;

  // Signals
  activeCategory = signal<Category>('All');
  searchText = signal<string>('');
  orderPreview = signal<{ batch: Batch; quantity: number } | null>(null);

  previewDetails = computed(() => {
    const preview = this.orderPreview();
    if (!preview) return null;
    const totalCost = preview.quantity * preview.batch.costPerUnit;
    const deliveryCharge = totalCost * 0.1;
    const finalAmount = totalCost + deliveryCharge;
    const expectedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];
    return { totalCost, deliveryCharge, finalAmount, expectedDelivery };
  });

  availableProducts = computed(() => {
    const batches = this.allBatches();
    const crops = this.allCrops();
    const consumerOrders = this.dataService.consumerOrders();

    return batches
      .map((batch) => {
        const orderedQuantity = consumerOrders
          .filter((o) => o.batchId === batch.id && o.status !== 'Rejected')
          .reduce((sum, o) => sum + o.quantityOrdered, 0);

        const availableQty = batch.quantity - orderedQuantity;

        return {
          batch,
          cropInfo: crops.find((crop) => crop.id === batch.cropId),
          availableQty: availableQty > 0 ? availableQty : 0,
        };
      })
      .filter((p) => p.availableQty > 0);
  });

  filteredProducts = computed(() => {
    const category = this.activeCategory();
    const text = this.searchText().toLowerCase();
    return this.availableProducts().filter((p) => {
      const matchesCategory = category === 'All' || p.cropInfo?.category === category;
      const matchesSearch = !text || p.batch.cropName.toLowerCase().includes(text);
      return matchesCategory && matchesSearch;
    });
  });

  categories: Category[] = ['All', 'Grain', 'Vegetable', 'Fruit', 'Dairy', 'Pulses'];

  setCategoryFilter(category: Category) {
    this.activeCategory.set(category);
  }

  addToCart(batch: Batch, quantity: number, availableQty: number) {
    if (quantity > 0 && quantity <= availableQty) {
      this.dataService.addToCart(batch, quantity);
    } else {
      alert('Please enter a valid quantity within stock.');
    }
  }

  buyNow(batch: Batch, quantity: number, availableQty: number) {
    const profile = this.userProfile();
    if (!profile || !profile.defaultDeliveryAddress) {
      alert('Please complete your profile with a default delivery address.');
      this.router.navigate(['/consumer/profile']);
      return;
    }
    if (quantity <= 0 || quantity > availableQty) {
      alert('Please enter a valid quantity within stock.');
      return;
    }
    this.orderPreview.set({ batch, quantity });
  }

  confirmBuyNow() {
    const preview = this.orderPreview();
    const profile = this.userProfile();
    if (!preview || !profile) return;

    this.dataService.addOrder({
      batchId: preview.batch.id,
      consumerId: this.currentUser()!.id,
      consumerName: profile.fullName,
      consumerPhone: profile.phone,
      consumerAddress: profile.defaultDeliveryAddress,
      quantityOrdered: preview.quantity,
      unit: preview.batch.unit,
      expectedDelivery: this.previewDetails()!.expectedDelivery,
    });

    alert(`Order placed for ${preview.quantity} ${preview.batch.unit} of ${preview.batch.cropName}!`);
    this.orderPreview.set(null);
    this.router.navigate(['/consumer/orders']);
  }

  cancelBuyNow() {
    this.orderPreview.set(null);
  }
}
