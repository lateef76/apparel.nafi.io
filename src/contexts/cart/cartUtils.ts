// src/contexts/cart/cartUtils.js
// All cart helper functions
export const CART_STORAGE_KEY = "cart";

export function loadCartFromStorage() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error("Failed to load cart from storage:", error);
    return [];
  }
}

export function saveCartToStorage(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save cart to storage:", error);
  }
}

export function calculateCartTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function calculateCartCount(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function addItemToCart(items, product) {
  const existingItem = items.find((item) => item.id === product.id);

  if (existingItem) {
    return items.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }

  return [...items, { ...product, quantity: 1 }];
}

export function removeItemFromCart(items, productId) {
  return items.filter((item) => item.id !== productId);
}

export function updateItemQuantity(items, productId, newQuantity) {
  if (newQuantity < 1) {
    return removeItemFromCart(items, productId);
  }

  return items.map((item) =>
    item.id === productId ? { ...item, quantity: newQuantity } : item,
  );
}
