import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import type { CartItem } from "../types";
import {
  FiTrash2,
  FiPlus,
  FiMinus,
  FiShoppingBag,
  FiArrowLeft,
  FiCreditCard,
  FiTruck,
  FiShoppingCart,
  FiShield,
  FiRefreshCw,
  FiX,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

export default function Cart() {
  const {
    cartItems,
    cartTotal,
    cartCount,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<CartItem | null>(null);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center max-w-md mx-auto">
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-full w-28 h-28 flex items-center justify-center mx-auto mb-6 shadow-inner">
            <FiShoppingCart className="h-14 w-14 text-primary-500" />
          </div>
          <h2 className="text-3xl font-serif font-bold mb-3 text-gray-800">
            Your cart is empty
          </h2>
          <p className="text-gray-600 mb-8">
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-lg shadow-primary-200/50 hover:scale-105 active:scale-95"
          >
            <FiShoppingBag className="mr-2" />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 lg:mb-12 animate-fade-in">
        <button
          onClick={() => navigate("/shop")}
          className="self-start flex items-center space-x-2 bg-white border border-primary-100 text-primary-700 px-4 py-2 rounded-xl hover:bg-primary-50 transition-all shadow-sm hover:shadow-md active:scale-95 group text-sm"
        >
          <FiArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span className="font-semibold">Continue Shopping</span>
        </button>
        
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-gray-900 flex items-center gap-4">
          <div className="bg-gradient-to-br from-primary-50 to-primary-100/50 p-3 rounded-2xl shadow-inner border border-primary-100/50">
            <FiShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 text-primary-600" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
             <span className="leading-none">My Cart</span>
             <span className="text-primary-600 font-sans text-sm sm:text-xl font-bold bg-primary-50 px-3 py-1 rounded-full border border-primary-100">
               {cartCount} {cartCount === 1 ? "Item" : "Items"}
             </span>
          </div>
        </h1>
        
        <div className="hidden lg:block w-32" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.cartItemId || `${item.id}-${item.size}-${item.color}`}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4 flex gap-3 sm:gap-4 items-center"
            >
              <CartItemImage item={item} onSelect={() => setSelectedProduct(item)} />

              <div className="flex-1">
                <div className="flex justify-between">
                  <Link
                    to={`/product/${item.id}`}
                    className="font-medium text-gray-800 hover:text-primary-600 text-sm sm:text-base transition-colors"
                  >
                    {item.name}
                  </Link>
                  <button
                    onClick={() => removeFromCart(item.cartItemId)}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    title="Remove item"
                  >
                    <FiX className="h-5 w-5" />
                  </button>
                </div>
                
                {/* Variant Attributes Display */}
                {( (item.size && item.size.toLowerCase() !== "n/a") || (item.color && item.color.toLowerCase() !== "n/a") ) && (
                  <div className="flex flex-wrap gap-2 mt-1 mb-2">
                    {item.size && item.size.toLowerCase() !== "n/a" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 text-gray-700 border border-gray-200 uppercase">
                        Size: {item.size}
                      </span>
                    )}
                    {item.color && item.color.toLowerCase() !== "n/a" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary-50 text-primary-700 border border-primary-100 uppercase">
                        Color: {item.color}
                      </span>
                    )}
                  </div>
                )}

                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  GH₵ {item.price.toFixed(2)} each
                </p>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border border-gray-200 rounded-lg text-sm">
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-50 rounded-l-lg transition-colors"
                    >
                      <FiMinus className="h-4 w-4" />
                    </button>
                    <span className="px-3 py-1 text-gray-700 border-x border-gray-200 min-w-10 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-50 rounded-r-lg transition-colors"
                    >
                      <FiPlus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="font-bold text-primary-700 text-sm sm:text-base">
                    GH₵ {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {cartItems.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={clearCart}
                className="text-sm text-gray-500 hover:text-red-500 transition-colors flex items-center"
              >
                <FiTrash2 className="mr-1 h-4 w-4" />
                Clear Cart
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-20">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Order Summary
            </h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium">GH₵ {cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span className="flex items-center">
                  <FiTruck className="mr-1 h-4 w-4" />
                  Delivery
                </span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between font-bold text-xl">
                  <span>Total</span>
                  <span className="text-primary-700">
                    GH₵ {cartTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (!user) {
                  navigate("/login");
                } else {
                  navigate("/checkout");
                }
              }}
              className="w-full bg-primary-600 text-white py-4 rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 flex items-center justify-center mb-4 font-bold text-lg hover:scale-[1.02] active:scale-98"
            >
              <FiCreditCard className="mr-2 h-6 w-6" />
              {user ? "Proceed to Checkout" : "Login to Checkout"}
            </button>

            <div className="flex justify-center space-x-4 text-xs text-gray-500">
              <span className="flex items-center">
                <FiShield className="mr-1" />
                Secure
              </span>
              <span className="flex items-center">
                <FiRefreshCw className="mr-1" />
                30-day returns
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-scale-up border border-gray-100">
            <div className="relative">
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur rounded-full text-gray-800 hover:bg-white shadow-md transition-all active:scale-90"
              >
                <FiX className="h-5 w-5" />
              </button>
              <div className="relative h-64 sm:h-80 bg-gray-50 flex items-center justify-center overflow-hidden">
                <img
                  src={selectedProduct.image_url}
                  alt={selectedProduct.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-serif font-bold text-gray-900 mb-4">{selectedProduct.name}</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                {(selectedProduct.size && selectedProduct.size.toLowerCase() !== "n/a") && (
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Selected Size</p>
                    <p className="text-lg font-black text-gray-800">{selectedProduct.size}</p>
                  </div>
                )}
                {(selectedProduct.color && selectedProduct.color.toLowerCase() !== "n/a") && (
                  <div className="p-3 bg-primary-50 rounded-xl border border-primary-100">
                    <p className="text-[10px] text-primary-400 uppercase font-bold tracking-widest mb-1">Selected Color</p>
                    <p className="text-lg font-black text-primary-900">{selectedProduct.color}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                <div>
                  <p className="text-sm text-gray-400 font-bold mb-1">Item Cost</p>
                  <p className="text-2xl font-black text-primary-700">GH₵ {selectedProduct.price.toFixed(2)}</p>
                </div>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CartItemImage({ item, onSelect }: { item: CartItem; onSelect: () => void }) {
  const [index, setIndex] = useState(0);
  const images = item.image_urls && item.image_urls.length > 0 ? item.image_urls : [item.image_url];
  const hasMultiple = images.length > 1;

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="relative w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0 group">
      <button
        onClick={onSelect}
        className="w-full h-full"
      >
        {images[index] ? (
          <>
            <img
              src={images[index]}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
               <FiShoppingBag className="text-white h-4 w-4 sm:h-6 sm:w-6" />
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FiShoppingBag className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
          </div>
        )}
      </button>

      {hasMultiple && (
        <div className="absolute inset-x-0 bottom-0 flex justify-between p-0.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-[1px]">
          <button
            onClick={handlePrev}
            className="p-1 bg-white/90 rounded shadow-sm text-gray-800 hover:bg-white active:scale-90"
          >
            <FiChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
          </button>
          <div className="flex gap-0.5 items-center">
            {images.slice(0, 5).map((_ : any, i : number) => (
              <div 
                key={i} 
                className={`w-1 h-1 rounded-full ${i === index ? 'bg-primary-600' : 'bg-gray-400'}`} 
              />
            ))}
          </div>
          <button
            onClick={handleNext}
            className="p-1 bg-white/90 rounded shadow-sm text-gray-800 hover:bg-white active:scale-90"
          >
            <FiChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
