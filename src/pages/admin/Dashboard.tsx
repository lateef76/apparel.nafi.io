// src/pages/admin/Dashboard.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import StatsCard from "../../components/admin/StatsCard";
import {
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiDollarSign,
  FiTrendingUp,
  FiClock,
  FiAlertCircle,
  FiArrowUp,
  FiArrowDown,
  FiX,
} from "react-icons/fi";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    users: 0,
    revenue: 0,
    pendingOrders: 0,
    lowStock: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [newCustomers, setNewCustomers] = useState<any[]>([]);
  const [salesComparison, setSalesComparison] = useState({ thisMonth: 0, lastMonth: 0 });
  const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showWelcome, setShowWelcome] = useState(() => {
    return !sessionStorage.getItem("admin_welcome_dismissed");
  });

  useEffect(() => {
    fetchDashboardData();

    // Auto-dismiss welcome banner after 30 seconds
    if (showWelcome) {
      const timer = setTimeout(() => {
        handleDismissWelcome();
      }, 30000);
      return () => clearTimeout(timer);
    }
  }, [showWelcome]);

  const handleDismissWelcome = () => {
    setShowWelcome(false);
    sessionStorage.setItem("admin_welcome_dismissed", "true");
  };

  async function fetchDashboardData() {
    try {
      setLoading(true);
      setError("");

      // Get products count
      const productsSnapshot = await getDocs(collection(db, "products"));
      const allProducts = productsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as any),
      }));
      const products = allProducts.length;

      // Get users count
      const usersSnapshot = await getDocs(collection(db, "users"));
      const allUsers = usersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as any),
      }));
      const users = allUsers.length;

      // Get orders data
      const ordersQ = query(
        collection(db, "orders"),
        orderBy("created_at", "desc"),
        limit(100),
      );
      const ordersSnapshot = await getDocs(ordersQ);
      const orders = ordersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as any),
      }));

      // Calculate order stats
      const totalOrders = orders?.length || 0;
      const pendingOrders =
        orders?.filter((o) => o.status === "pending").length || 0;
      const totalRevenue =
        orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

      // Get low stock products (stock < 10)
      const lowStockProducts = allProducts
        .filter((p) => p.stock && p.stock < 10 && p.stock > 0)
        .sort((a, b) => (a.stock || 0) - (b.stock || 0))
        .slice(0, 5);

      // Format recent orders with customer names
      const formattedOrders = [];
      for (const order of orders.slice(0, 5)) {
        let customer = "Unknown Customer";
        if (order.user_id) {
          try {
            const userDocSnap = await getDoc(doc(db, "users", order.user_id));
            if (userDocSnap.exists()) {
              const userData = userDocSnap.data();
              customer = userData.full_name || userData.email || customer;
            }
          } catch (err) {
            console.warn("Could not fetch user name:", err);
          }
        }

        formattedOrders.push({
          id: order.id,
          order_number: order.order_number,
          customer: customer,
          amount: order.total_amount,
          status: order.status,
          date: (order.created_at?.toDate
            ? new Date(order.created_at.toDate())
            : order.created_at
            ? new Date(order.created_at)
            : new Date()
          ).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
        });
      }

      // Get top products by quantity sold
      const orderItemsSnapshot = await getDocs(collection(db, "order_items"));
      const itemsByProduct: Record<string, any> = {};
      const itemsByProductRevenue: Record<string, any> = {};
      orderItemsSnapshot.docs.forEach((doc) => {
        const data = doc.data();
        if (data.product_name) {
          itemsByProduct[data.product_name] =
            (itemsByProduct[data.product_name] || 0) + (data.quantity || 0);
          itemsByProductRevenue[data.product_name] =
            (itemsByProductRevenue[data.product_name] || 0) +
            ((data.price || 0) * (data.quantity || 0));
        }
      });

      const topProductsList = Object.entries(itemsByProduct)
        .map(([name, quantity]) => ({
          product_name: name,
          quantity,
          revenue: itemsByProductRevenue[name] || 0,
        }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      // Calculate sales comparison (this month vs last month)
      const now = new Date();
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      const thisMonthRevenue = orders
        .filter((o) => {
          const orderDate = new Date(o.created_at);
          return orderDate >= thisMonthStart;
        })
        .reduce((sum, order) => sum + (order.total_amount || 0), 0);

      const lastMonthRevenue = orders
        .filter((o) => {
          const orderDate = new Date(o.created_at);
          return orderDate >= lastMonthStart && orderDate <= lastMonthEnd;
        })
        .reduce((sum, order) => sum + (order.total_amount || 0), 0);

      // Calculate monthly revenue for last 6 months
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = monthDate.toLocaleString("en-US", { month: "short" });
        const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
        const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

        const monthRevenue = orders
          .filter((o) => {
            const orderDate = new Date(o.created_at);
            return orderDate >= monthStart && orderDate <= monthEnd;
          })
          .reduce((sum, order) => sum + (order.total_amount || 0), 0);

        monthlyData.push({
          month: monthName,
          revenue: monthRevenue,
        });
      }

      // Get new customers (joined in last 30 days)
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const newCustomersList = allUsers
        .filter((u) => {
          if (u.created_at) {
            const createdDate = new Date(u.created_at);
            return createdDate >= thirtyDaysAgo;
          }
          return false;
        })
        .slice(0, 5);



      setStats({
        products: products || 0,
        orders: totalOrders,
        users: users || 0,
        revenue: totalRevenue,
        pendingOrders: pendingOrders,
        lowStock: lowStockProducts?.length || 0,
      });

      setRecentOrders(formattedOrders);
      setTopProducts(topProductsList);
      setNewCustomers(newCustomersList);
      setSalesComparison({
        thisMonth: thisMonthRevenue,
        lastMonth: lastMonthRevenue,
      });
      setMonthlyRevenue(monthlyData);
    } catch (err: any) {
      console.error("Error fetching dashboard data:", err);
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      completed:
        "bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium",
      processing:
        "bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs font-medium",
      pending:
        "bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-medium",
      shipped:
        "bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs font-medium",
      delivered:
        "bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium",
      cancelled:
        "bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-medium",
    };
    return (
      (statusClasses as any)[status] ||
      "bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium"
    );
  };

  const salesGrowth = ((salesComparison.thisMonth - salesComparison.lastMonth) / (salesComparison.lastMonth || 1)) * 100;
  const maxRevenue = Math.max(...monthlyRevenue.map((m) => m.revenue), 10000);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FiAlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-800 font-medium mb-2">
            Error Loading Dashboard
          </p>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6 p-3 md:p-6">
      {/* Welcome Section */}
      {showWelcome && (
        <div className="relative bg-gradient-to-r from-primary-800 via-primary-600 to-primary-900 rounded-2xl p-3 sm:p-4 md:p-8 text-white shadow-lg overflow-hidden group">
          <button 
            onClick={handleDismissWelcome}
            className="absolute top-2 right-2 p-2 text-white/50 hover:text-white transition-colors"
          >
            <FiX className="h-5 w-5" />
          </button>
          <h1 className="text-xl sm:text-2xl md:text-4xl font-serif font-bold mb-2">
            Dashboard
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-primary-100">
            Welcome back! Here's what's happening with your store today.
          </p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
        <StatsCard
          title="Total Products"
          value={stats.products}
          icon={FiPackage}
          color="primary"
          to="/admin/products"
        />
        <StatsCard
          title="Total Orders"
          value={stats.orders}
          icon={FiShoppingCart}
          color="primary"
          to="/admin/orders"
        />
        <StatsCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon={FiClock}
          color="primary"
          to="/admin/orders"
        />
        <StatsCard
          title="Total Users"
          value={stats.users}
          icon={FiUsers}
          color="primary"
          to="/admin/users"
        />
        <StatsCard
          title="Total Revenue"
          value={`GH₵ ${stats.revenue.toLocaleString()}`}
          icon={FiDollarSign}
          color="primary"
          to="/admin/orders"
        />
        <StatsCard
          title="Low Stock Items"
          value={stats.lowStock}
          icon={FiAlertCircle}
          color="primary"
          to="/admin/products?filter=low-stock"
        />
      </div>

      {/* Sales Comparison & Revenue Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">This Month</h3>
            <div className={`flex items-center gap-1 ${salesGrowth >= 0 ? "text-green-600" : "text-red-600"}`}>
              {salesGrowth >= 0 ? <FiArrowUp size={18} /> : <FiArrowDown size={18} />}
              <span className="font-semibold">{Math.abs(salesGrowth).toFixed(1)}%</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">GH₵ {salesComparison.thisMonth.toLocaleString()}</p>
          <p className="text-sm text-gray-500 mt-2">vs last month: GH₵ {salesComparison.lastMonth.toLocaleString()}</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend (6 Months)</h3>
          <div className="space-y-2">
            {monthlyRevenue.map((data) => (
              <div key={data.month} className="flex items-center gap-3">
                <span className="w-12 text-sm font-medium text-gray-600">{data.month}</span>
                <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all"
                    style={{ width: `${(data.revenue / maxRevenue) * 100}%` }}
                  ></div>
                </div>
                <span className="w-24 text-sm font-semibold text-gray-900 text-right shrink-0">
                  {data.revenue >= 1000 
                    ? `GH₵ ${(data.revenue / 1000).toFixed(1)}k` 
                    : `GH₵ ${data.revenue.toFixed(0)}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
        {/* Recent Orders */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg md:text-xl font-serif font-bold mb-4 flex items-center justify-between gap-2">
            <span className="flex items-center space-x-2 min-w-0">
              <FiClock className="h-4 w-4 md:h-5 md:w-5 text-primary-600 flex-shrink-0" />
              <span className="text-gray-800 text-sm md:text-base truncate">
                Recent Orders
              </span>
            </span>
            <Link
              to="/admin/orders"
              className="text-xs md:text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap"
            >
              View All →
            </Link>
          </h2>

          {recentOrders.length === 0 ? (
            <div className="text-center py-6 md:py-8">
              <FiShoppingCart className="h-8 w-8 md:h-12 md:w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm md:text-base text-gray-500">
                No orders yet
              </p>
            </div>
          ) : (
            <div className="space-y-2 md:space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-2 md:p-3 bg-gray-50 rounded-lg gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-xs md:text-sm text-gray-800 truncate">
                      #{order.order_number}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {order.customer}
                    </p>
                    <p className="text-xs text-gray-400">{order.date}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-medium text-xs md:text-sm text-primary-600">
                      GH₵ {order.amount?.toFixed(2)}
                    </p>
                    <span
                      className={`${getStatusBadge(order.status)} text-xs inline-block mt-1`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg md:text-xl font-serif font-bold mb-4 flex items-center justify-between gap-2">
            <span className="flex items-center space-x-2 min-w-0">
              <FiTrendingUp className="h-4 w-4 md:h-5 md:w-5 text-green-600 flex-shrink-0" />
              <span className="text-gray-800 text-sm md:text-base truncate">
                Top Products
              </span>
            </span>
            <Link
              to="/admin/products"
              className="text-xs md:text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap"
            >
              View All →
            </Link>
          </h2>

          {topProducts.length === 0 ? (
            <div className="text-center py-6 md:py-8">
              <FiPackage className="h-8 w-8 md:h-12 md:w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm md:text-base text-gray-500">
                No sales data yet
              </p>
            </div>
          ) : (
            <div className="space-y-2 md:space-y-3">
              {topProducts.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 md:p-3 bg-gray-50 rounded-lg gap-2"
                >
                  <div className="flex items-center space-x-2 md:space-x-3 min-w-0 flex-1">
                    <span className="text-xs md:text-sm font-medium text-gray-500 flex-shrink-0">
                      #{index + 1}
                    </span>
                    <p className="font-medium text-xs md:text-sm text-gray-800 truncate">
                      {item.product_name}
                    </p>
                  </div>
                  <p className="text-xs md:text-sm font-medium text-green-600 flex-shrink-0">
                    {item.quantity} sold
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>



      {/* New Customers */}
      <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">New Customers (Last 30 Days)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Joined</th>
              </tr>
            </thead>
            <tbody>
              {newCustomers.length > 0 ? newCustomers.map((customer, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{customer.full_name}</td>
                  <td className="py-3 px-4 text-gray-700">{customer.email}</td>
                  <td className="py-3 px-4 text-gray-600">
                    {customer.created_at ? new Date(customer.created_at).toLocaleDateString() : "N/A"}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="py-3 px-4 text-center text-gray-500">
                    No new customers in the last 30 days
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Low Stock Alert */}
      {stats.lowStock > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FiAlertCircle className="h-5 w-5 text-yellow-600" />
            <p className="text-yellow-800">
              <span className="font-medium">{stats.lowStock} products</span> are
              running low on stock
            </p>
          </div>
          <Link
            to="/admin/products?filter=low-stock"
            className="text-sm bg-yellow-600 text-white px-3 py-1 rounded-lg hover:bg-yellow-700"
          >
            View
          </Link>
        </div>
      )}
    </div>
  );
}
