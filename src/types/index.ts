// src/types/index.ts
import { Timestamp } from "firebase/firestore";

/**
 * Product Variant Definition
 */
export interface ProductVariant {
  id: string;
  size?: string;
  color?: string;
  price: number;
  stock: number;
}

/**
 * Core Product Definition
 */
export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  old_price?: number;
  discount?: number;
  category?: string;
  image_url: string; // Base image
  image_urls?: string[]; // Gallery
  sizes?: string[];
  colors?: string[];
  stock: number;
  rating?: number;
  created_at?: string;
  isFeatured?: boolean;
  variants?: ProductVariant[];
}

/**
 * Item in the Shopping Cart
 */
export interface CartItem extends Product {
  quantity: number;
  cartItemId: string; // Unique ID including variants
  size?: string;
  color?: string;
  // Backward compatibility with legacy selectedX fields if needed, 
  // but let's stick to size/color for consistency with Orders.
}

/**
 * User Profile Definition
 */
export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role?: 'user' | 'admin';
  full_name?: string;
  phone?: string;
  created_at?: string;
  updated_at?: string;
  addresses?: Address[];
}

/**
 * Shipping Address Definition
 */
export interface Address {
  fullName: string;
  email: string;
  phone: string;
  address?: string; // Legacy/General
  addressLine1?: string;
  addressLine2?: string;
  city: string;
  region?: string;
  state?: string; // Same as region
  digitalAddress?: string;
  zipCode?: string;
  country: string;
}

/**
 * Simplified Order Status
 */
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

/**
 * Order Record from Firestore
 */
export interface Order {
  id?: string;
  order_number: string;
  user_id: string;
  guest_email: string | null;
  total_amount: number;
  subtotal: number;
  shipping_cost: number;
  shipping_address: Address;
  notes: string;
  status: OrderStatus;
  created_at: Timestamp | string | any;
  createdAt?: string | Date; // For compatibility
  items?: OrderItem[];
  total?: number; // For compatibility
}

/**
 * Individual Item within an Order
 */
export interface OrderItem {
  id: string;
  order_id: string;
  user_id: string;
  guest_email?: string | null;
  product_id: string;
  product_name: string;
  image_url?: string | null;
  size?: string | null;
  color?: string | null;
  quantity: number;
  price: number;
  total: number;
  created_at: string;
}

/**
 * Intersection for full order details
 */
export interface OrderWithItems extends Order {
  items: OrderItem[];
}

/**
 * Review System
 */
export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userPhotoURL?: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: Date | string;
  updatedAt?: Date | string;
  verified?: boolean;
  helpful?: number;
}

/**
 * Product Rating Statistics
 */
export interface ProductRating {
  productId: string;
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    [key: number]: number;
  };
}

/**
 * Newsletter and Marketing
 */
export interface NewsletterSubscription {
  email: string;
  subscribedAt: Date | string;
}
