export interface Crop {
  id: string;
  farmerId: string;
  farmerName: string;
  cropName: string;
  category: 'Grain' | 'Vegetable' | 'Fruit' | 'Other';
  season: 'Rainy' | 'Winter' | 'Summer' | 'Autumn' | 'Other';
  status: 'Planted' | 'Growing' | 'Harvested';
  fieldLocation: string;
  area: number;
  areaUnit: 'Acres' | 'Hectares';
  aiYield: number;
}

export interface Batch {
  id: string;
  cropId: string;
  cropName: string;
  farmerId: string;
  farmerName: string;
  quantity: number;
  unit: 'g' | 'kg' | 'tons' | 'other';
  costPerUnit: number;
  harvestDate: string;
  pesticideName: string;
  pesticideType: 'Chemical' | 'Organic' | 'Bio';
  cropImage: string; // base64 string
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Picking & Packing' | 'Shipped (hub)' | 'Out for delivery' | 'Delivered' | 'Rejected';
export type TraceEventType = 'Transport' | 'Warehouse In' | 'Warehouse Out' | 'Confirmed' | 'Picking & Packing' | 'Shipped (hub)' | 'Out for delivery' | 'Delivered';

export interface TraceRecord {
  id: string;
  batchId: string;
  orderId?: string;
  farmerId: string;
  eventType: TraceEventType;
  quantity: number;
  unit: string;
  costPerUnit: number;
  location: string;
  handledBy: string;
  distributorId?: string;
  timestamp: Date;
}

export interface ConsumerOrder {
    id: string;
    batchId: string;
    consumerId: string;
    consumerName: string;
    consumerPhone: string;
    consumerAddress: string;
    quantityOrdered: number;
    unit: string;
    expectedDelivery: string;
    status: OrderStatus;
}

export interface CartItem {
  batch: Batch;
  quantity: number;
}
