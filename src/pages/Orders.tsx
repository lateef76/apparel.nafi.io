// src/pages/Orders.jsx
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import {
  FiPackage,
  FiCalendar,
  FiDollarSign,
  FiEye,
  FiAlertCircle,
} from "react-icons/fi";
import { getOrderStatusColor, getOrderStatusText } from "../utils/orderUtils";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const q = query(
        collection(db, "orders"),
        where("user_id", "==", user?.uid),
      );

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const getTime = (v) => {
        if (!v) return 0;
        if (v.toDate) return v.toDate().getTime();
        if (typeof v === "number") return v;
        return new Date(v).getTime();
      };

      data.sort(
        (a, b) => (getTime(b.created_at) || 0) - (getTime(a.created_at) || 0),
      );

      setOrders(data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching orders:", err);
      const msg = err?.message || String(err);
      setError({ message: msg, indexUrl: null });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-neutral-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
          <FiAlertCircle className="h-10 w-10 text-amber-500" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Unable to load orders</h2>
        <p className="text-neutral-600 mb-4">{error.message}</p>
        {error.indexUrl && (
          <a
            href={error.indexUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-block btn-primary mb-3"
          >
            Create index in Firebase Console
          </a>
        )}
        <div>
          <button onClick={fetchOrders} className="btn-outline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-neutral-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
          <FiPackage className="h-10 w-10 text-neutral-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
        <p className="text-neutral-600 mb-6">
          Looks like you haven't placed any orders.
        </p>
        <Link to="/shop" className="btn-primary">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-serif font-bold mb-8">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="card-classic p-6 hover:shadow-elegant transition-shadow"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
              <div>
                <p className="text-sm text-neutral-500">
                  Order #{order.order_number}
                </p>
                <div className="flex items-center space-x-4 mt-1">
                  <span className="flex items-center space-x-1 text-sm">
                    <FiCalendar className="text-neutral-400" />
                    <span>
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </span>
                  <span className="flex items-center space-x-1 text-sm">
                    <FiDollarSign className="text-neutral-400" />
                    <span>GH₵{order.total_amount?.toFixed(2)}</span>
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-4 mt-2 md:mt-0">
                <span className={getOrderStatusColor(order.status)}>
                  {getOrderStatusText(order.status)}
                </span>
                <Link
                  to={`/order/${order.order_number}`}
                  className="btn-outline py-1! px-3!"
                >
                  <FiEye className="mr-1" />
                  View
                </Link>
              </div>
            </div>

            {/* Order items preview */}
            <div className="border-t pt-4">
              <p className="text-sm text-neutral-500 mb-3">Items:</p>
              <OrderItemsPreview
                orderId={order.id}
                totalItems={order.items?.length || 0}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrderItemsPreview({ orderId, totalItems }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItems() {
      try {
        setLoading(true);
        const q = query(
          collection(db, "order_items"),
          where("order_id", "==", orderId),
          limit(5), // Show more items for horizontal scroll
        );

        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setItems(data || []);
      } catch (error) {
        console.error("Error fetching order items:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchItems();
  }, [orderId]);

  if (loading) {
    return <p className="text-sm text-neutral-400">Loading items...</p>;
  }

  return (
    <div>
      {/* Mobile: Horizontal scrollable layout */}
      <div className="md:hidden overflow-x-auto scrollbar-hide -mx-2 px-2">
        <div className="flex gap-3 pb-2">
          {items.map((item, index) => (
            <div
              key={index}
              className="shrink-0 w-28 bg-neutral-50 rounded-lg overflow-hidden"
            >
              <div className="aspect-square bg-white flex items-center justify-center">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FiPackage className="w-8 h-8 text-neutral-300" />
                )}
              </div>
              <div className="p-2">
                <p className="text-xs font-medium text-neutral-700 truncate">
                  {item.product_name}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Qty: {item.quantity}
                </p>
                {item.size && (
                  <p className="text-xs text-neutral-400">Size: {item.size}</p>
                )}
              </div>
            </div>
          ))}
          {totalItems > items.length && (
            <div className="shrink-0 w-28 bg-neutral-50 rounded-lg flex items-center justify-center">
              <p className="text-xs text-neutral-500 text-center px-2">
                +{totalItems - items.length} more
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Desktop/Tablet: List layout */}
      <div className="hidden md:block space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="w-16 h-16 bg-neutral-100 rounded shrink-0 overflow-hidden">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.product_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FiPackage className="w-6 h-6 text-neutral-300" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-neutral-700">
                {item.product_name}
              </p>
              <p className="text-xs text-neutral-500 mt-0.5">
                Quantity: {item.quantity}
                {item.size && ` • Size: ${item.size}`}
                {item.color && ` • Color: ${item.color}`}
              </p>
            </div>
          </div>
        ))}
        {totalItems > items.length && (
          <p className="text-sm text-primary-600 mt-2">
            +{totalItems - items.length} more item
            {totalItems - items.length > 1 ? "s" : ""}
          </p>
        )}
      </div>
    </div>
  );
}
