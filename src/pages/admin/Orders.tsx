// src/pages/admin/Orders.jsx
import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  getDocs,
  updateDoc,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import {
  FiPackage,
  FiSearch,
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiTruck,
  FiClock,
} from "react-icons/fi";
import {
  getOrderStatusColor,
  getOrderStatusText,
} from "../../utils/orderUtils";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const q = query(collection(db, "orders"), orderBy("created_at", "desc"));

      const querySnapshot = await getDocs(q);
      const data = [];

      for (const docSnap of querySnapshot.docs) {
        const order = {
          id: docSnap.id,
          ...docSnap.data(),
        };

        // Fetch user profile data
        try {
          const userDocRef = doc(db, "users", order.user_id);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            order.user_profile = userDocSnap.data();
          }
        } catch (err) {
          console.warn("Could not fetch user profile:", err);
        }

        data.push(order);
      }

      setOrders(data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateOrderStatus(orderId, newStatus) {
    try {
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, { status: newStatus });

      // Refresh orders
      fetchOrders();
      setShowModal(false);
    } catch (error) {
      console.error("Error updating order:", error);
    }
  }

  const filteredOrders = orders.filter(
    (order) =>
      order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user_profile?.full_name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      order.user_profile?.email
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-neutral-800">
          Orders
        </h1>
        <p className="text-neutral-500 mt-1">Manage customer orders</p>
      </div>

      {/* Search */}
      <div className="card-classic p-4">
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="   Search by order number or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-classic pl-[3.5rem]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="card-classic overflow-hidden">
        {/* Mobile + Tablet: Card reflow */}
        <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="bg-white rounded-lg p-4 shadow-sm border border-neutral-100"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-base">
                    Order #{order.order_number}
                  </h3>
                  <p className="text-sm text-neutral-500 mt-1">
                    {order.user_profile?.full_name || "N/A"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-neutral-600">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-sm font-medium text-primary-700">
                    ${order.total_amount?.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className={getOrderStatusColor(order.status)}>
                  {getOrderStatusText(order.status)}
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowModal(true);
                    }}
                    className="inline-flex items-center px-3 py-2 rounded-lg border border-neutral-200 hover:bg-neutral-50"
                    aria-label={`Manage order ${order.order_number}`}
                    style={{ minWidth: 44, minHeight: 44 }}
                  >
                    <FiEye className="mr-2" />
                    <span className="text-sm">Manage</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">
                  Order
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-neutral-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 font-medium">
                    #{order.order_number}
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium">
                        {order.user_profile?.full_name || "N/A"}
                      </p>
                      <p className="text-sm text-neutral-500">
                        {order.user_profile?.email}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-neutral-600">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-primary-700">
                    ${order.total_amount?.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={getOrderStatusColor(order.status)}>
                      {getOrderStatusText(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowModal(true);
                      }}
                      className="btn-outline py-1! px-3!"
                    >
                      <FiEye className="mr-1" />
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Management Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-serif font-bold mb-4">
                Order #{selectedOrder.order_number}
              </h2>

              {/* Customer Info */}
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Customer</h3>
                <p>{selectedOrder.user_profile?.full_name}</p>
                <p className="text-sm text-neutral-600">
                  {selectedOrder.user_profile?.email}
                </p>
              </div>

              {/* Shipping Address */}
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Shipping Address</h3>
                <div className="text-sm text-neutral-600">
                  <p>{selectedOrder.shipping_address?.fullName}</p>
                  <p>{selectedOrder.shipping_address?.address}</p>
                  <p>
                    {selectedOrder.shipping_address?.city},
                    {selectedOrder.shipping_address?.state}
                    {selectedOrder.shipping_address?.zipCode}
                  </p>
                  <p>{selectedOrder.shipping_address?.country}</p>
                </div>
              </div>

              {/* Order Items */}
              <OrderItems orderId={selectedOrder.id} />

              {/* Update Status */}
              <div className="mt-6 pt-4 border-t">
                <h3 className="font-semibold mb-3">Update Status</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "pending",
                    "processing",
                    "shipped",
                    "delivered",
                    "cancelled",
                  ].map((status) => (
                    <button
                      key={status}
                      onClick={() =>
                        updateOrderStatus(selectedOrder.id, status)
                      }
                      disabled={status === selectedOrder.status}
                      className={`px-4 py-2 rounded-lg capitalize ${
                        status === selectedOrder.status
                          ? "bg-primary-600 text-white"
                          : "bg-neutral-100 hover:bg-neutral-200"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Close Button */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderItems({ orderId }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    async function fetchItems() {
      try {
        const q = query(
          collection(db, "order_items"),
          where("order_id", "==", orderId),
        );

        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setItems(data || []);
      } catch (error) {
        console.error("Error fetching order items:", error);
      }
    }
    fetchItems();
  }, [orderId]);

  return (
    <div>
      <h3 className="font-semibold mb-2">Items</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>
              {item.quantity}x {item.product_name}
            </span>
            <span className="font-medium">${item.total.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
