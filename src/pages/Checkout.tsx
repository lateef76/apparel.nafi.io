import { useState, useActionState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { placeOrder } from "../services/orderService";
import type { CartItem, OrderItem, Order } from "../types";

import {
  FiUser,
  FiMapPin,
  FiHome,
  FiPhone,
  FiMail,
  FiCreditCard,
  FiArrowLeft,
  FiAlertCircle,
  FiShield,
  FiLock,
  FiX,
} from "react-icons/fi";

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [shippingCost] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<CartItem | null>(null);
  
  const [state, formAction, isPending] = useActionState(
    async (_prevState: { error: string | null } | null, formData: FormData) => {
      try {
        const orderNumber = `ORD-${Date.now()}`;
        const email = formData.get("email") as string;
        
        const orderData: Omit<Order, "id" | "created_at"> = {
          user_id: user?.uid || "guest",
          guest_email: !user ? email : null,
          order_number: orderNumber,
          total_amount: cartTotal + shippingCost,
          subtotal: cartTotal,
          shipping_cost: shippingCost,
          shipping_address: {
            fullName: formData.get("fullName") as string,
            email: email,
            phone: formData.get("phone") as string,
            address: formData.get("address") as string,
            city: formData.get("city") as string,
            region: formData.get("region") as string,
            digitalAddress: formData.get("digitalAddress") as string,
            country: "Ghana",
          },
          notes: formData.get("notes") as string,
          status: "pending",
        };

        const orderItems: Omit<OrderItem, "id" | "order_id" | "created_at">[] = cartItems.map(item => ({
          user_id: user?.uid || "guest",
          guest_email: !user ? email : null,
          product_id: item.id,
          product_name: item.name,
          image_url: item.image_url || null,
          size: item.size || null,
          color: item.color || null,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
        }));

        await placeOrder(orderData, orderItems);
        clearCart();
        navigate(`/order/${orderNumber}`);
        return { error: null };
      } catch (err: any) {
        return { error: err.message || "Failed to place order" };
      }
    },
    null
  );

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="h-16 w-16 text-error mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <button onClick={() => navigate("/shop")} className="btn-primary mt-4">Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button onClick={() => navigate("/cart")} className="btn-secondary px-4 py-2 text-sm mb-6 flex items-center gap-2 transition-all active:scale-95">
        <FiArrowLeft /> Back to Cart
      </button>

      <h1 className="text-3xl font-serif font-bold mb-8 text-neutral-900 animate-fade-in">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <form action={formAction} className="space-y-6 animate-fade-in">
            {state?.error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-center space-x-2 animate-shake">
                <FiAlertCircle className="h-5 w-5" />
                <span>{state.error}</span>
              </div>
            )}

            {/* Contact Information */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
               <h2 className="text-xl font-bold flex items-center gap-2 text-neutral-800">
                 <FiUser className="text-primary-600" /> Contact Details
               </h2>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="relative">
                   <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                   <input 
                     type="text" 
                     name="fullName" 
                     defaultValue={profile?.full_name || ""} 
                     placeholder="Full Name" 
                     className="w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                     required 
                   />
                 </div>
                 <div className="relative">
                   <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                   <input 
                     type="email" 
                     name="email" 
                     defaultValue={user?.email || ""} 
                     placeholder="Email Address" 
                     className="w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                     required 
                   />
                 </div>
               </div>
               <div className="relative">
                 <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                 <input 
                   type="tel" 
                   name="phone" 
                   placeholder="Phone Number" 
                   className="w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                   required 
                 />
               </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
               <h2 className="text-xl font-bold flex items-center gap-2 text-neutral-800">
                 <FiMapPin className="text-primary-600" /> Delivery Address
               </h2>
               <div className="relative">
                 <FiHome className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                 <input 
                   type="text" 
                   name="address" 
                   placeholder="Street Address" 
                   className="w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                   required 
                 />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <input 
                   type="text" 
                   name="city" 
                   placeholder="City" 
                   className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                   required 
                 />
                 <select 
                   name="region" 
                   className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all cursor-pointer appearance-none bg-white font-medium" 
                   required
                   defaultValue=""
                 >
                   <option value="" disabled>Select Region</option>
                   <option value="Greater Accra">Greater Accra</option>
                   <option value="Ashanti">Ashanti</option>
                   <option value="Central">Central</option>
                   <option value="Western">Western</option>
                   <option value="Eastern">Eastern</option>
                   <option value="Volta">Volta</option>
                   <option value="Northern">Northern</option>
                   <option value="Upper East">Upper East</option>
                   <option value="Upper West">Upper West</option>
                   <option value="Bono">Bono</option>
                   <option value="Bono East">Bono East</option>
                   <option value="Ahafo">Ahafo</option>
                   <option value="Western North">Western North</option>
                   <option value="Oti">Oti</option>
                   <option value="Savannah">Savannah</option>
                   <option value="North East">North East</option>
                 </select>
               </div>
               <div className="relative">
                 <input 
                   type="text" 
                   name="digitalAddress" 
                   placeholder="Digital Address (Ghana Post GPS)" 
                   className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                 />
               </div>
               <div className="relative">
                 <textarea 
                   name="notes" 
                   placeholder="Order Notes (Optional)" 
                   rows={3}
                   className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all" 
                 />
               </div>
            </div>

            <button 
              type="submit" 
              disabled={isPending} 
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 text-lg shadow-primary-100"
            >
               {isPending ? (
                 <div className="flex items-center gap-2">
                   <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                   Processing...
                 </div>
               ) : (
                 <><FiCreditCard /> Place Order (GH₵ {(cartTotal + shippingCost).toFixed(2)})</>
               )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm sticky top-20 animate-fade-in delay-75">
             <h2 className="text-xl font-bold mb-6 text-neutral-800">Order Summary</h2>
             <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
               {cartItems.map(item => (
                  <div key={item.cartItemId} className="flex justify-between items-start text-sm border-b border-neutral-50 pb-3 last:border-0 last:pb-0 group">
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSelectedProduct(item)}
                        className="w-12 h-12 bg-neutral-100 rounded-lg overflow-hidden shrink-0 relative hover:ring-2 hover:ring-primary-500 transition-all"
                      >
                        <img src={item.image_url || item.image_urls?.[0]} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <div className="bg-white/90 p-1 rounded-full shadow-sm">
                             <FiAlertCircle className="h-3 w-3 text-primary-600" />
                           </div>
                        </div>
                      </button>
                      <div>
                        <p className="font-medium text-neutral-800 truncate max-w-[120px]">{item.name}</p>
                        <div className="flex flex-col gap-1 mt-1">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Qty: {item.quantity}</span>
                          {( (item.size && item.size.toLowerCase() !== "n/a") || (item.color && item.color.toLowerCase() !== "n/a") ) && (
                            <div className="flex flex-wrap gap-1">
                              {item.size && item.size.toLowerCase() !== "n/a" && (
                                <span className="px-1.5 py-0.5 rounded bg-gray-100 text-[9px] font-black text-gray-500 uppercase">
                                  {item.size}
                                </span>
                              )}
                              {item.color && item.color.toLowerCase() !== "n/a" && (
                                <span className="px-1.5 py-0.5 rounded bg-primary-50 text-[9px] font-black text-primary-600 uppercase">
                                  {item.color}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="font-bold text-neutral-900">GH₵ {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
             </div>
             
             <div className="border-t border-neutral-50 pt-4 space-y-3">
               <div className="flex justify-between text-neutral-600">
                 <span>Subtotal</span>
                 <span>GH₵ {cartTotal.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-neutral-600">
                 <span>Delivery</span>
                 <span className={shippingCost === 0 ? "text-green-600 font-medium" : ""}>
                   {shippingCost === 0 ? "Free" : `GH₵ ${shippingCost.toFixed(2)}`}
                 </span>
               </div>
               <div className="flex justify-between font-black text-xl text-primary-700 pt-2 border-t border-neutral-50">
                 <span>Total</span>
                 <span>GH₵ {(cartTotal + shippingCost).toFixed(2)}</span>
               </div>
             </div>

             <div className="mt-8 pt-6 border-t border-neutral-50 space-y-4">
                <div className="flex items-center justify-center gap-2 text-green-600 text-sm font-medium">
                  <FiShield /> Secure SSL Checkout
                </div>
                <div className="flex items-center justify-center gap-2 text-neutral-400 text-xs">
                  <FiLock /> Encrypted Transaction
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in shadow-2xl">
          <div className="bg-white rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl animate-scale-up border border-neutral-100">
            <div className="relative">
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur rounded-full text-neutral-800 hover:bg-white shadow-md transition-all active:scale-90"
              >
                <FiX className="h-4 w-4" />
              </button>
              <div className="relative h-64 bg-neutral-50 flex items-center justify-center overflow-hidden">
                <img
                  src={selectedProduct.image_url || selectedProduct.image_urls?.[0]}
                  alt={selectedProduct.name}
                  className="max-w-full max-h-full object-contain p-4"
                />
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-serif font-bold text-neutral-900 mb-4">{selectedProduct.name}</h3>
              
              <div className="grid grid-cols-2 gap-3 mb-6">
                {(selectedProduct.size && selectedProduct.size.toLowerCase() !== "n/a") && (
                  <div className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-100">
                    <p className="text-[9px] text-neutral-400 uppercase font-black tracking-widest mb-1">Selected Size</p>
                    <p className="text-base font-black text-neutral-800">{selectedProduct.size}</p>
                  </div>
                )}
                {(selectedProduct.color && selectedProduct.color.toLowerCase() !== "n/a") && (
                  <div className="p-2.5 bg-primary-50 rounded-xl border border-primary-100">
                    <p className="text-[9px] text-primary-400 uppercase font-black tracking-widest mb-1">Selected Color</p>
                    <p className="text-base font-black text-primary-900">{selectedProduct.color}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                <div>
                  <p className="text-xs text-neutral-400 font-bold mb-1">Variant Price</p>
                  <p className="text-xl font-black text-primary-700">GH₵ {selectedProduct.price.toFixed(2)}</p>
                </div>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors shadow-lg shadow-primary-100"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
