import { Injectable, signal } from '@angular/core';
import { FarmerProfile, DistributorProfile, ConsumerProfile } from '../models/user.model';
import { Crop, Batch, TraceRecord, ConsumerOrder, CartItem, OrderStatus, TraceEventType } from '../models/farm.model';

@Injectable({ providedIn: 'root' })
export class DataService {
  // Profiles
  farmerProfiles = signal<FarmerProfile[]>([]);
  distributorProfiles = signal<DistributorProfile[]>([]);
  consumerProfiles = signal<ConsumerProfile[]>([]);

  // Farm Data
  crops = signal<Crop[]>([]);
  batches = signal<Batch[]>([]);
  traceRecords = signal<TraceRecord[]>([]);
  consumerOrders = signal<ConsumerOrder[]>([]);

  // Cart
  cart = signal<CartItem[]>([]);

  // ID Counters
  private nextCropId = 1;
  private nextBatchId = 1;
  private nextTraceId = 1;
  private nextOrderId = 1;

  // Profile Management
  getFarmerProfile(userId: string) {
    return this.farmerProfiles().find(p => p.userId === userId);
  }

  updateFarmerProfile(profile: FarmerProfile) {
    const index = this.farmerProfiles().findIndex(p => p.userId === profile.userId);
    if (index > -1) {
      this.farmerProfiles.update(profiles => {
        profiles[index] = profile;
        return [...profiles];
      });
    } else {
      this.farmerProfiles.update(profiles => [...profiles, profile]);
    }
  }
  
  getDistributorProfile(userId: string) {
    return this.distributorProfiles().find(p => p.userId === userId);
  }

  updateDistributorProfile(profile: DistributorProfile) {
    const index = this.distributorProfiles().findIndex(p => p.userId === profile.userId);
    if (index > -1) {
      this.distributorProfiles.update(profiles => {
        profiles[index] = profile;
        return [...profiles];
      });
    } else {
      this.distributorProfiles.update(profiles => [...profiles, profile]);
    }
  }
  
  getConsumerProfile(userId: string) {
    return this.consumerProfiles().find(p => p.userId === userId);
  }

  updateConsumerProfile(profile: ConsumerProfile) {
    const index = this.consumerProfiles().findIndex(p => p.userId === profile.userId);
    if (index > -1) {
      this.consumerProfiles.update(profiles => {
        profiles[index] = profile;
        return [...profiles];
      });
    } else {
      this.consumerProfiles.update(profiles => [...profiles, profile]);
    }
  }

  // Farmer Data Management
  addCrop(crop: Omit<Crop, 'id' | 'aiYield'>) {
    const newCrop: Crop = {
      ...crop,
      id: `CROP-${this.nextCropId++}`,
      aiYield: Math.floor(Math.random() * 1000) + 500, // Simple AI yield simulation
    };
    this.crops.update(crops => [...crops, newCrop]);
  }

  addBatch(batch: Omit<Batch, 'id'>) {
    const newBatch: Batch = {
      ...batch,
      id: `BCH-${this.nextBatchId++}`,
    };
    this.batches.update(batches => [...batches, newBatch]);
  }

  addTraceRecord(record: Omit<TraceRecord, 'id' | 'timestamp'>) {
    const newRecord: TraceRecord = {
      ...record,
      id: `TRC-${this.nextTraceId++}`,
      timestamp: new Date(),
    };
    this.traceRecords.update(records => [...records, newRecord]);
  }

  // Consumer Actions
  addOrder(order: Omit<ConsumerOrder, 'id' | 'status'>) {
    const newOrder: ConsumerOrder = {
      ...order,
      id: `ORD-${this.nextOrderId++}`,
      status: 'Pending',
    };
    this.consumerOrders.update(orders => [...orders, newOrder]);
  }

  // Distributor Actions
  updateOrderStatusAndCreateTrace(order: ConsumerOrder, newStatus: OrderStatus, distributorProfile: DistributorProfile) {
    // 1. Update the order status
    this.consumerOrders.update(orders => orders.map(o =>
        o.id === order.id ? { ...o, status: newStatus } : o
    ));

    // 2. Create a corresponding trace record for fulfillment steps
    const validTraceEventTypes: TraceEventType[] = ['Confirmed', 'Picking & Packing', 'Shipped (hub)', 'Out for delivery', 'Delivered'];
    if (validTraceEventTypes.includes(newStatus as any)) {
      const newRecord: Omit<TraceRecord, 'id' | 'timestamp'> = {
          batchId: order.batchId,
          orderId: order.id,
          farmerId: this.batches().find(b => b.id === order.batchId)?.farmerId || 'N/A',
          eventType: newStatus as TraceEventType,
          quantity: order.quantityOrdered,
          unit: order.unit,
          costPerUnit: 0, // Not relevant for fulfillment trace
          location: distributorProfile.warehouseAddress,
          handledBy: distributorProfile.companyName,
          distributorId: distributorProfile.userId,
      };
      this.addTraceRecord(newRecord);
    }
  }
  
  // Cart Management
  addToCart(batch: Batch, quantity: number) {
    const existingItem = this.cart().find(item => item.batch.id === batch.id);
    if (existingItem) {
        this.cart.update(currentCart => currentCart.map(item => item.batch.id === batch.id ? { ...item, quantity: item.quantity + quantity } : item));
        alert('Item quantity updated in cart!');
    } else {
        this.cart.update(currentCart => [...currentCart, { batch, quantity }]);
        alert('Item added to cart!');
    }
  }

  removeFromCart(batchId: string) {
      this.cart.update(currentCart => currentCart.filter(item => item.batch.id !== batchId));
  }

  clearCart() {
      this.cart.set([]);
  }

  placeOrderFromCart(consumerProfile: ConsumerProfile) {
      if (!this.cart().length) {
          alert('Your cart is empty.');
          return false;
      }

      this.cart().forEach(item => {
          this.addOrder({
              batchId: item.batch.id,
              consumerId: consumerProfile.userId,
              consumerName: consumerProfile.fullName,
              consumerPhone: consumerProfile.phone,
              consumerAddress: consumerProfile.defaultDeliveryAddress,
              quantityOrdered: item.quantity,
              unit: item.batch.unit,
              expectedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          });
      });

      this.clearCart();
      alert('Your order has been placed successfully!');
      return true;
  }

  // Data cleanup on user removal
  cleanupDataForUser(userId: string) {
    this.farmerProfiles.update(p => p.filter(x => x.userId !== userId));
    this.distributorProfiles.update(p => p.filter(x => x.userId !== userId));
    this.consumerProfiles.update(p => p.filter(x => x.userId !== userId));
    this.crops.update(c => c.filter(x => x.farmerId !== userId));
    this.batches.update(b => b.filter(x => x.farmerId !== userId));
    this.traceRecords.update(t => t.filter(x => x.farmerId !== userId));
    this.consumerOrders.update(o => o.filter(x => x.consumerId !== userId));
  }
}
