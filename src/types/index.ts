// Global type definitions for the application

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category?: string;
  images?: string[];
  imageUrl?: string;
  stock?: number;
  created_at?: Date | string;
  featured?: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product?: Product;
  size?: string;
  color?: string;
}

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

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: Address;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface Address {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface NewsletterSubscription {
  email: string;
  subscribedAt: Date | string;
}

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

export interface ProductRating {
  productId: string;
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}
