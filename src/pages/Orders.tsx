import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  limit,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import {
  FiPackage,
  FiCalendar,
  FiEye,
  FiAlertCircle,
} from "react-icons/fi";
import { getOrderStatusColor, getOrderStatusText } from "../utils/orderUtils";
import { orderConverter } from "../services/orderService";
import type { Order, OrderItem } from "../types";


export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; indexUrl?: string | null } | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const q = query(
        collection(db, "orders").withConverter(orderConverter),
        where("user_id", "==", user.uid)
      );

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => doc.data());

      setOrders(data);
      setError(null);
    } catch (err: any) {
      console.error("Error fetching orders:", err);
      setError({ message: err.message || "Failed to load orders", indexUrl: null });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const sortedOrders = useMemo(() => {
    const getTime = (v: any) => {
      if (!v) return 0;
      if (v.toDate) return v.toDate().getTime();
      if (typeof v === "number") return v;
      return new Date(v).getTime();
    };

    return [...orders].sort(
      (a, b) => (getTime(b.created_at) || 0) - (getTime(a.created_at) || 0),
    );
  }, [orders]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600 font-medium">Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="bg-red-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 border border-red-100">
          <FiAlertCircle className="h-10 w-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-serif font-bold mb-2">Unable to load orders</h2>
        <p className="text-neutral-500 mb-6 max-w-sm mx-auto">{error.message}</p>
        <button onClick={fetchOrders} className="btn-secondary px-8">Retry Fetching</button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="bg-neutral-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 border border-neutral-100">
          <FiPackage className="h-10 w-10 text-neutral-400" />
        </div>
        <h2 className="text-2xl font-serif font-bold mb-2">No orders found</h2>
        <p className="text-neutral-500 mb-8 max-w-sm mx-auto">It looks like you haven't placed any orders yet. Start shopping to find your next favorite piece!</p>
        <Link to="/shop" className="btn-primary px-10">Go to Shop</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fade-in">
      <div className="flex items-center gap-4 mb-10">
        <h1 className="text-4xl font-serif font-bold text-neutral-900">My Orders</h1>
        <div className="h-px flex-1 bg-neutral-100 hidden sm:block"></div>
        <span className="text-sm font-bold text-neutral-400 uppercase tracking-widest">{orders.length} total</span>
      </div>

      <div className="space-y-6">
        {sortedOrders.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
            <div className="p-4 md:p-6 border-b border-neutral-50 bg-neutral-50/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-sm text-neutral-500">
                  <div className="flex items-center gap-1.5">
                    <FiCalendar className="w-4 h-4" />
                    <span>
                      {order.created_at?.toDate
                        ? new Date(order.created_at.toDate()).toLocaleDateString()
                        : order.created_at
                        ? new Date(order.created_at).toLocaleDateString()
                        : 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getOrderStatusColor(order.status)}`}>
                    {getOrderStatusText(order.status)}
                  </span>
                  <Link
                    to={`/order/${order.order_number}`}
                    className="flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <FiEye className="w-4 h-4" />
                    <span>Details</span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="p-4 md:p-6 relative">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
                {/* Purchased Items Section */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-4">
                    <h4 className="text-sm font-semibold text-neutral-800 uppercase tracking-tight">Purchased Items</h4>
                    <div className="h-px flex-1 bg-neutral-100"></div>
                  </div>
                  <OrderItemsPreview
                    orderId={order.id!}
                    userId={user?.uid}
                    totalItems={order.items?.length || 0}
                  />
                </div>

                {/* Total Amount Section - Desktop: Aligned Left inside the right column flow */}
                <div className="lg:w-48 shrink-0 flex flex-col items-end lg:items-end justify-end self-end lg:self-stretch lg:justify-end">
                  <div className="text-right">
                    <span className="text-xs text-neutral-400 uppercase font-medium tracking-wider mb-1 block">Order Amount</span>
                    <div className="flex items-baseline justify-end gap-1 text-primary-700">
                      <span className="text-sm font-bold">GH₵</span>
                      <span className="text-3xl font-black tracking-tight leading-none">
                        {(Number(order.total_amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrderItemImage({ imageUrl, productId, alt }: { imageUrl?: string; productId?: string; alt: string }) {
  const [src, setSrc] = useState<string | null>(imageUrl || null);
  const [loading, setLoading] = useState(!imageUrl && !!productId);

  useEffect(() => {
    if (imageUrl) {
      setSrc(imageUrl);
      setLoading(false);
      return;
    }
    if (!productId) {
      setLoading(false);
      return;
    }
    async function fetchProductImage() {
      try {
        const productDoc = await getDoc(doc(db, "products", productId!));
        if (productDoc.exists()) {
          const data = productDoc.data();
          setSrc(data.image_url || data.imageUrl || null);
        }
      } catch (err) {
        console.error("Error healing image:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProductImage();
  }, [imageUrl, productId]);

  if (loading) return (
    <div className="w-full h-full flex items-center justify-center bg-neutral-50 rounded">
      <div className="w-4 h-4 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
    </div>
  );
  if (src) return <img src={src} alt={alt} className="w-full h-full object-cover rounded" />;
  return (
    <div className="w-full h-full flex items-center justify-center bg-neutral-50 text-neutral-300 rounded">
      <FiPackage className="w-6 h-6" />
    </div>
  );
}

function OrderItemsPreview({ orderId, userId, totalItems }: { orderId: string; userId?: string; totalItems: number }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItems() {
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        const q = query(
          collection(db, "order_items"),
          where("order_id", "==", orderId),
          where("user_id", "==", userId),
          limit(5)
        );
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as OrderItem[];
        setItems(data || []);
      } catch (error) {
        console.error("Error fetching order items:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchItems();
  }, [orderId, userId]);

  if (loading) return <p className="text-sm text-neutral-400">Loading items...</p>;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-3 p-2 rounded-xl border border-neutral-50 bg-white md:bg-transparent hover:border-primary-100 hover:bg-primary-50/10 transition-all duration-300 shadow-sm md:shadow-none">
            <div className="w-14 h-14 md:w-16 md:h-16 bg-neutral-100 rounded-lg shrink-0 overflow-hidden shadow-sm">
              <OrderItemImage imageUrl={item.image_url || undefined} productId={item.product_id} alt={item.product_name} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-neutral-800 truncate">{item.product_name}</p>
              <div className="flex items-center gap-1.5 mt-1 text-xs text-neutral-500">
                 <span className="font-medium px-1.5 py-0.5 bg-neutral-100 rounded uppercase">Qty: {item.quantity}</span>
                 {item.size && <span className="truncate opacity-75">• {item.size}</span>}
              </div>
            </div>
          </div>
        ))}
        {totalItems > items.length && (
          <div className="flex items-center justify-center p-3 sm:p-4 rounded-xl border border-dashed border-neutral-200 text-xs text-neutral-500 font-medium bg-neutral-50/50 h-[72px] md:h-[80px]">
            +{totalItems - items.length} more products in this order
          </div>
        )}
      </div>
    </div>
  );
}
