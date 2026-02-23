// src/contexts/cart/CartProvider.jsx
// This file ONLY exports the Provider component
import { useState, useEffect } from "react";
import { CartContext } from "./CartContext";
import {
  loadCartFromStorage,
  saveCartToStorage,
  calculateCartTotal,
  calculateCartCount,
  addItemToCart,
  removeItemFromCart,
  updateItemQuantity,
} from "./cartUtils";

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    return loadCartFromStorage();
  });

  useEffect(() => {
    saveCartToStorage(cartItems);
  }, [cartItems]);

  function addToCart(product) {
    setCartItems((prevItems) => addItemToCart(prevItems, product));
  }

  function removeFromCart(productId) {
    setCartItems((prevItems) => removeItemFromCart(prevItems, productId));
  }

  function updateQuantity(productId, newQuantity) {
    setCartItems((prevItems) =>
      updateItemQuantity(prevItems, productId, newQuantity),
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  const cartCount = calculateCartCount(cartItems);
  const cartTotal = calculateCartTotal(cartItems);

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
