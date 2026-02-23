// src/pages/OrderConfirmation.jsx
import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import {
  FiCheckCircle,
  FiPackage,
  FiCalendar,
  FiDollarSign,
  FiHome,
  FiShoppingBag,
  FiAlertCircle,
} from "react-icons/fi";
import { getOrderStatusColor, getOrderStatusText } from "../utils/orderUtils";

interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  total?: number;
}

interface OrderData {
  id: string;
  order_number?: string;
  status?: string;
  created_at?: string;
  total_amount?: number;
  shipping_address?: {
    fullName?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    region?: string;
    zipCode?: string;
    digitalAddress?: string;
    country?: string;
  };
}

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrder = useCallback(async () => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }

    try {
      // Fetch order - support both authenticated and guest orders
      let q;
      if (user) {
        q = query(
          collection(db, "orders"),
          where("order_number", "==", orderNumber),
          where("user_id", "==", user.uid),
        );
      } else {
        // For guest orders, just search by order number
        q = query(
          collection(db, "orders"),
          where("order_number", "==", orderNumber),
        );
      }

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        throw new Error("Order not found");
      }

      const orderData = {
        id: querySnapshot.docs[0].id,
        ...querySnapshot.docs[0].data(),
      };
      setOrder(orderData);

      // Fetch order items
      const itemsQ = query(
        collection(db, "order_items"),
        where("order_id", "==", orderData.id),
      );

      const itemsSnapshot = await getDocs(itemsQ);
      const itemsData: Array<Record<string, any>> = itemsSnapshot.docs.map(
        (doc) => ({
          id: doc.id,
          ...doc.data(),
        }),
      );
      const normalizedItems: OrderItem[] = (itemsData || []).map((item) => ({
        id: item.id,
        product_name: item.product_name || "Item",
        quantity: item.quantity ?? 0,
        total: item.total,
      }));

      setItems(normalizedItems);
    } catch (err) {
      console.error("Error fetching order:", err);
      setError("Order not found");
    } finally {
      setLoading(false);
    }
  }, [orderNumber, user]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <FiAlertCircle className="h-16 w-16 text-error mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-error mb-2">
            Order Not Found
          </h2>
          <p className="text-neutral-600 mb-6">
            {error || "Unable to load order"}
          </p>
          <Link to="/" className="btn-primary">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const shippingAddress = order.shipping_address || {};
  const cityRegion = [
    shippingAddress.city,
    shippingAddress.state || shippingAddress.region,
  ]
    .filter(Boolean)
    .join(", ");
  const postal = shippingAddress.zipCode || shippingAddress.digitalAddress;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="bg-success-light rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
          <FiCheckCircle className="h-10 w-10 text-success" />
        </div>
        <h1 className="text-3xl font-serif font-bold mb-2">
          Thank You for Your Order!
        </h1>
        <p className="text-neutral-600">
          Order #{order.order_number} has been placed successfully.
        </p>
      </div>

      {/* Order Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card-classic p-6">
          <h2 className="font-semibold mb-4 flex items-center space-x-2">
            <FiPackage className="text-primary-600" />
            <span>Order Status</span>
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-neutral-600">Status:</span>
              <span className={getOrderStatusColor(order.status)}>
                {getOrderStatusText(order.status)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Date:</span>
              <span className="flex items-center space-x-1">
                <FiCalendar className="text-neutral-400" />
                <span>
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString()
                    : "-"}
                </span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Total:</span>
              <span className="flex items-center space-x-1 font-bold text-primary-700">
                <FiDollarSign />
                <span>GH₵{order.total_amount?.toFixed(2)}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="card-classic p-6">
          <h2 className="font-semibold mb-4 flex items-center space-x-2">
            <FiHome className="text-primary-600" />
            <span>Shipping Address</span>
          </h2>
          <div className="space-y-1 text-neutral-600">
            <p>{shippingAddress.fullName}</p>
            <p>{shippingAddress.address}</p>
            <p>
              {cityRegion} {postal}
            </p>
            <p>{shippingAddress.country}</p>
            <p className="mt-2">{shippingAddress.email}</p>
            {shippingAddress.phone && <p>{shippingAddress.phone}</p>}
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="card-classic p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Order Items</h2>
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center py-2 border-b last:border-0"
            >
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-sm text-neutral-500">Qty: {item.quantity}</p>
              </div>
              <p className="font-medium">GH₵{item.total?.toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t flex justify-between font-bold">
          <span>Total</span>
          <span className="text-primary-700">
            GH₵{order.total_amount?.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center space-x-4">
        <Link to="/shop" className="btn-secondary">
          <FiShoppingBag className="mr-2" />
          Continue Shopping
        </Link>
        <Link to="/orders" className="btn-primary">
          View My Orders
        </Link>
      </div>
    </div>
  );
}
