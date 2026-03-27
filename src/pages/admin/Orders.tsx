// src/pages/admin/Orders.jsx
import { useState, useEffect } from "react";
import {
  collection,
  query,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  where,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import {
  FiEye,
  FiTrash2,
} from "react-icons/fi";
import Modal from "../../components/common/Modal";
import {
  getOrderStatusColor,
  getOrderStatusText,
} from "../../utils/orderUtils";

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "info" | "danger" | "success" | "warning";
    onConfirm?: () => void;
    showCancel?: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const q = query(collection(db, "orders"));

      const querySnapshot = await getDocs(q);
      const data = [];

      for (const docSnap of querySnapshot.docs) {
        const order: any = {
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

      const getTime = (v: any) => {
        if (!v) return 0;
        if (v.toDate) return v.toDate().getTime();
        if (typeof v === "number") return v;
        return new Date(v).getTime();
      };

      data.sort(
        (a: any, b: any) => (getTime(b.created_at) || 0) - (getTime(a.created_at) || 0),
      );

      setOrders(data || []);
    } catch (error: any) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateOrderStatus(orderId: string, newStatus: string) {
    try {
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, { status: newStatus });

      // Refresh orders
      fetchOrders();
      setShowModal(false);
    } catch (error: any) {
      console.error("Error updating order status:", error);
      setModalConfig({
        isOpen: true,
        title: "Update Error",
        message: "Failed to update order status. Please try again.",
        type: "danger",
        showCancel: false,
      });
    }
  }

  async function handleDeleteOrder(orderId: string, orderNumber: string) {
    setModalConfig({
      isOpen: true,
      title: "Delete Order?",
      message: `Are you sure you want to permanently delete order #${orderNumber}? This action cannot be undone.`,
      type: "danger",
      showCancel: true,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, "orders", orderId));
          setOrders((prev) => prev.filter((o) => o.id !== orderId));
        } catch (error: any) {
          console.error("Error deleting order:", error);
          setModalConfig({
            isOpen: true,
            title: "Delete Error",
            message: "Failed to delete order. Please try again.",
            type: "danger",
            showCancel: false,
          });
        }
      },
    });
  }

  const filteredOrders = orders.filter(
    (order: any) => {
      const matchesSearch = 
        order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.user_profile?.full_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        order.user_profile?.email
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());
          
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    }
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

      {/* Search and Filter */}
      <div className="card-classic p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by order number or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-classic px-4"
            />
          </div>
          <div className="sm:w-48 shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-kit"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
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
                    {order.created_at?.toDate
                      ? new Date(order.created_at.toDate()).toLocaleDateString()
                      : order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "N/A"}
                  </p>
                    GH₵{order.total_amount?.toFixed(2)}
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
                    className="w-10 h-10 flex items-center justify-center bg-primary-500 text-primary-900 rounded-lg hover:bg-primary-600 transition-all shadow-md active:scale-95"
                    title={`Manage Order #${order.order_number}`}
                  >
                    <FiEye className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteOrder(order.id, order.order_number)}
                    className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-lg hover:bg-red-100 hover:text-red-600 transition-all shadow-md active:scale-95"
                    title={`Delete Order #${order.order_number}`}
                  >
                    <FiTrash2 className="h-5 w-5" />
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
                    {order.created_at?.toDate
                      ? new Date(order.created_at.toDate()).toLocaleDateString()
                      : order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="px-6 py-4 font-medium text-primary-700">
                    GH₵{order.total_amount?.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={getOrderStatusColor(order.status)}>
                      {getOrderStatusText(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowModal(true);
                        }}
                        className="w-9 h-9 flex items-center justify-center bg-primary-500 text-primary-900 rounded-lg hover:bg-primary-600 transition-all shadow-sm active:scale-95"
                        title="Manage Order"
                      >
                        <FiEye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteOrder(order.id, order.order_number)}
                        className="w-9 h-9 flex items-center justify-center bg-red-50 text-red-500 rounded-lg hover:bg-red-100 hover:text-red-600 transition-all shadow-sm active:scale-95"
                        title="Delete Order"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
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
      <Modal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        showCancel={modalConfig.showCancel}
      />
    </div>
  );
}

function OrderItems({ orderId }: { orderId: string }) {
  const [items, setItems] = useState<any[]>([]);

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
            <span className="font-medium">GH₵{item.total.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
