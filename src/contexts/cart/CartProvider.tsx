import { useState, useEffect, useMemo, useCallback } from "react";
import { CartContext } from "./CartContext";
import {
  loadCartFromStorage,
  saveCartToStorage,
  getCartTotal,
  getCartCount,
  addToCart,
  removeFromCart,
  updateQuantity,
} from "./cartUtils";
import type { CartItem, Product } from "../../types";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = loadCartFromStorage();
    // Migration: Ensure all existing items have a stable cartItemId
    return saved.map((item: any) => ({
      ...item,
      cartItemId: item.cartItemId || `${item.id}-${item.size || 'no'}-${item.color || 'no'}`
    }));
  });

  useEffect(() => {
    saveCartToStorage(cartItems);
  }, [cartItems]);

  const addItemToCart = useCallback((product: Product, size?: string, color?: string) => {
    setCartItems((prevItems) => addToCart(prevItems, product, size, color));
  }, []);
  
  const removeItemFromCart = useCallback((cartItemId: string) => {
    setCartItems((prevItems) => removeFromCart(prevItems, cartItemId));
  }, []);
  
  const updateItemQuantity = useCallback((cartItemId: string, newQuantity: number) => {
    setCartItems((prevItems) =>
      updateQuantity(prevItems, cartItemId, newQuantity),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = useMemo(() => getCartCount(cartItems), [cartItems]);
  const cartTotal = useMemo(() => getCartTotal(cartItems), [cartItems]);

  const value = useMemo(() => ({
    cartItems,
    cartCount,
    cartTotal,
    addToCart: addItemToCart,
    removeFromCart: removeItemFromCart,
    updateQuantity: updateItemQuantity,
    clearCart,
  }), [cartItems, cartCount, cartTotal, addItemToCart, removeItemFromCart, updateItemQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
