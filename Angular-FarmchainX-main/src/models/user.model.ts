export type UserRole = 'Admin' | 'Farmer' | 'Distributor' | 'Consumer';

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string; // In a real app, never store plain text passwords
  role: UserRole;
  isBlocked?: boolean;
}

export interface FarmerProfile {
  userId: string;
  farmerName: string;
  location: string;
  phoneNumber: string;
}

export interface DistributorProfile {
  userId:string;
  companyName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  warehouseAddress: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
  licenseNumber: string;
}

export interface ConsumerProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  dob?: string;
  gender?: 'Male' | 'Female' | 'Other';
  country: string;
  state: string;
  city: string;
  defaultDeliveryAddress: string;
  additionalAddresses?: string[];
  accountNumber?: string;
}
