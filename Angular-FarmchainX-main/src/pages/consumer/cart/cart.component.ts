import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DataService } from '../../../services/data.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule]
})
export class CartComponent {
  dataService = inject(DataService);
  authService = inject(AuthService);
  router = inject(Router);

  cartItems = this.dataService.cart;
  currentUser = this.authService.currentUser;
  userProfile = computed(() => this.dataService.consumerProfiles().find(p => p.userId === this.currentUser()?.id));
  showCheckoutModal = signal(false);

  cartTotal = computed(() => {
    return this.cartItems().reduce((total, item) => total + (item.quantity * item.batch.costPerUnit), 0);
  });

  deliveryCharges = computed(() => this.cartTotal() * 0.10);

  finalTotal = computed(() => this.cartTotal() + this.deliveryCharges());
  
  expectedDeliveryDate = computed(() => {
    return new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  });

  removeFromCart(batchId: string) {
    this.dataService.removeFromCart(batchId);
  }

  checkout() {
    const profile = this.userProfile();
    if (!profile || !profile.defaultDeliveryAddress) {
        alert('Please complete your profile with a default delivery address before checking out.');
        this.router.navigate(['/consumer/profile']);
        return;
    }
    this.showCheckoutModal.set(true);
  }

  confirmCheckout() {
    const profile = this.userProfile()!;
    if (this.dataService.placeOrderFromCart(profile)) {
      this.showCheckoutModal.set(false);
      this.router.navigate(['/consumer/orders']);
    }
  }

  cancelCheckout() {
      this.showCheckoutModal.set(false);
  }
}
