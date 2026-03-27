// src/pages/admin/Users.tsx
import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { FiSearch, FiUsers, FiAlertCircle } from "react-icons/fi";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const [usersSnapshot, ordersSnapshot, orderItemsSnapshot] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "orders")),
          getDocs(collection(db, "order_items"))
        ]);

        const itemsPerOrder: Record<string, number> = {};
        orderItemsSnapshot.docs.forEach((docSnap) => {
          const item = docSnap.data();
          if (item.order_id) {
            itemsPerOrder[item.order_id] = (itemsPerOrder[item.order_id] || 0) + (item.quantity || 1);
          }
        });

        const productsBought: Record<string, number> = {};
        const totalSpent: Record<string, number> = {};
        ordersSnapshot.docs.forEach((docSnap) => {
          const order = docSnap.data();
          // Count order only if it belongs to a user and has been delivered
          if (order.user_id && order.status === "delivered") {
            productsBought[order.user_id] = (productsBought[order.user_id] || 0) + (itemsPerOrder[docSnap.id] || 0);
            totalSpent[order.user_id] = (totalSpent[order.user_id] || 0) + (order.total_amount || order.amount || 0);
          }
        });

        const data = usersSnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
          productsBought: productsBought[docSnap.id] || 0,
          totalSpent: totalSpent[docSnap.id] || 0,
        }));
        
        // Sort users from highest spent to lowest
        const sortedData = data.sort((a, b) => b.totalSpent - a.totalSpent);
        
        setUsers(sortedData);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return users.filter((user) => {
      const name = (user.full_name || user.displayName || "").toLowerCase();
      const email = (user.email || "").toLowerCase();
      return name.includes(term) || email.includes(term);
    });
  }, [users, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-800">
            Customers
          </h1>
          <p className="text-sm text-gray-500">
            View and manage registered customers
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border p-8 text-center">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center">
          <FiAlertCircle className="h-10 w-10 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No users found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-gray-200">
              <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                <tr className="divide-x divide-gray-200">
                  <th className="text-left px-4 py-3 font-semibold w-16">Avatar</th>
                  <th className="text-left px-4 py-3 font-semibold">Name</th>
                  <th className="text-left px-4 py-3 font-semibold">Phone</th>
                  <th className="text-left px-4 py-3 font-semibold">Email</th>
                  <th className="text-center px-4 py-3 font-semibold">Products Bought</th>
                  <th className="text-right px-4 py-3 font-semibold">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 divide-x divide-gray-200">
                    <td className="px-4 py-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold">
                        {(user.full_name || user.displayName || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">
                        {user.full_name || user.displayName || "User"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {user.phone || "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{user.email}</td>
                    <td className="px-4 py-3 text-center">
                      {user.productsBought > 0 ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 min-w-[1.5rem] justify-center">
                          {user.productsBought}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-800 font-semibold whitespace-nowrap">
                      {user.totalSpent > 0 ? `GH₵ ${user.totalSpent.toFixed(2)}` : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 flex items-center gap-3">
        <FiUsers className="h-5 w-5 text-primary-600" />
        <p className="text-sm text-gray-700">
          Want advanced user analytics? We can add segmentation and lifetime
          value metrics.
        </p>
      </div>
    </div>
  );
}
