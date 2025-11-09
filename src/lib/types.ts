import type { Timestamp } from 'firebase/firestore';

export interface User {
  id: string;
  name: string | null;
  email: string | null;
  photoURL: string | null;
  lastSeen?: Timestamp;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  imageHint: string;
  category: 'vitamins-supplements' | 'pain-relief' | 'first-aid' | 'cold-flu' | 'personal-care' | 'electronic' | 'chemicals';
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: Timestamp;
  trackingId?: string;
  shippingAddress?: string;
  paymentMethod?: 'Cash on Delivery';
}
