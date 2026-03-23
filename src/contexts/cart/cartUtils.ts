// src/contexts/cart/cartUtils.ts
import { CartItem, Product } from "../../types";

export const CART_STORAGE_KEY = "cart";

export function loadCartFromStorage(): CartItem[] {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error("Failed to load cart from storage:", error);
    return [];
  }
}

export function saveCartToStorage(items: CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save cart to storage:", error);
  }
}

export const getCartTotal = (items: CartItem[]): number => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

export const getCartCount = (items: CartItem[]): number => {
  return items.reduce((sum, item) => sum + item.quantity, 0);
};

export const isInCart = (items: CartItem[], cartItemId: string): boolean => {
  return items.some((item) => item.cartItemId === cartItemId);
};

export const addToCart = (items: CartItem[], product: Product, size?: string, color?: string): CartItem[] => {
  const finalSize = size || "nosize";
  const finalColor = color || "nocolor";
  const cartItemId = `${product.id}-${finalSize}-${finalColor}`;
  
  const existingItem = items.find((item) => item.cartItemId === cartItemId);

  if (existingItem) {
    return items.map((item) =>
      item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }

  const newItem: CartItem = {
    ...product,
    cartItemId,
    size: size && size.toLowerCase() !== "n/a" ? size : undefined,
    color: color && color.toLowerCase() !== "n/a" ? color : undefined,
    quantity: 1
  };

  return [...items, newItem];
};

export const removeFromCart = (items: CartItem[], cartItemId: string): CartItem[] => {
  return items.filter((item) => item.cartItemId !== cartItemId);
};

export const updateQuantity = (items: CartItem[], cartItemId: string, newQuantity: number): CartItem[] => {
  if (newQuantity < 1) {
    return items.filter((item) => item.cartItemId !== cartItemId);
  }

  return items.map((item) =>
    item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item,
  );
};
