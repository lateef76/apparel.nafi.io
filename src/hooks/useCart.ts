// src/hooks/useCart.ts
import { useContext } from "react";
import { CartContext, type CartContextType } from "../contexts/cart/CartContext";

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
