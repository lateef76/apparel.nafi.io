// src/pages/admin/Dashboard.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, doc, getDoc, setDoc } from "firebase/firestore";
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
  FiRefreshCcw,
} from "react-icons/fi";
import Modal from "../../components/common/Modal";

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
  const [availableRevenue, setAvailableRevenue] = useState(0);
  const [currentRevenue, setCurrentRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showWelcome, setShowWelcome] = useState(() => {
    return !sessionStorage.getItem("admin_welcome_dismissed");
  });
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [hasTopProductsReset, setHasTopProductsReset] = useState(false);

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

  const parseDate = (dateField: any): Date => {
    if (!dateField) return new Date();
    if (dateField.toDate) return dateField.toDate();
    if (dateField instanceof Date) return dateField;
    const d = new Date(dateField);
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const fetchTopProductsOnly = async () => {
    try {
      // Get last reset settings (publicly readable so Bestsellers page can use it too)
      const settingsSnap = await getDoc(doc(db, "store_settings", "bestsellers"));
      const lastResetStr = settingsSnap.exists() ? settingsSnap.data()?.lastReset : null;
      const lastResetDate = lastResetStr ? new Date(lastResetStr) : null;
      setHasTopProductsReset(!!lastResetDate);

      // Get top products by quantity sold
      const orderItemsSnapshot = await getDocs(collection(db, "order_items"));
      const itemsByProduct: Record<string, any> = {};
      const itemsByProductRevenue: Record<string, any> = {};
      orderItemsSnapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        
        // If a reset occurred, ignore items sold before the reset date
        const itemDate = data.created_at ? new Date(data.created_at) : new Date(0);
        if (lastResetDate && itemDate < lastResetDate) {
          return;
        }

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

      setTopProducts(topProductsList);
    } catch (err) {
      console.error("Failed to fetch top products:", err);
    }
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

      // Get all orders for accurate total stats
      const allOrdersSnapshot = await getDocs(collection(db, "orders"));
      const orders = allOrdersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as any),
      }));

      // Calculate order stats
      const totalOrders = orders?.length || 0;
      const pendingOrders =
        orders?.filter((o) => o.status === "pending").length || 0;
      const totalRevenue =
        orders?.reduce((sum, order) => sum + Number(order.total_amount || 0), 0) || 0;

      // Available balance = all orders except cancelled
      const availableBalance = orders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

      // Current balance = only delivered orders
      const currentBalance = orders
        .filter((o) => o.status === "delivered")
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

      // Get low stock products (stock <= 5)
      const lowStockProducts = allProducts
        .filter((p) => typeof p.stock === "number" && p.stock <= 5 && p.stock >= 0)
        .sort((a, b) => (a.stock || 0) - (b.stock || 0));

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
          amount: Number(order.total_amount || 0),
          status: order.status,
          date: parseDate(order.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
        });
      }

      // Fetch top products separately
      await fetchTopProductsOnly();

      // Calculate sales comparison (this month vs last month)
      const now = new Date();
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      const thisMonthRevenue = orders
        .filter((o) => {
          const orderDate = parseDate(o.created_at);
          return orderDate >= thisMonthStart;
        })
        .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

      const lastMonthRevenue = orders
        .filter((o) => {
          const orderDate = parseDate(o.created_at);
          return orderDate >= lastMonthStart && orderDate <= lastMonthEnd;
        })
        .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

      // Calculate monthly revenue for last 6 months
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = monthDate.toLocaleString("en-US", { month: "short" });
        const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
        const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

        const monthRevenue = orders
          .filter((o) => {
            const orderDate = parseDate(o.created_at);
            return orderDate >= monthStart && orderDate <= monthEnd;
          })
          .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

        monthlyData.push({
          month: monthName,
          revenue: monthRevenue,
        });
      }

      // Fetch order_items to calculate products bought per new customer
      const orderItemsSnap = await getDocs(collection(db, "order_items"));
      const itemsPerOrder: Record<string, number> = {};
      orderItemsSnap.docs.forEach((docSnap) => {
        const item = docSnap.data();
        if (item.order_id) {
          itemsPerOrder[item.order_id] = (itemsPerOrder[item.order_id] || 0) + (item.quantity || 1);
        }
      });

      // Get new customers (joined in last 30 days)
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const newCustomersList = allUsers
        .filter((u) => {
          if (u.created_at) {
            const createdDate = parseDate(u.created_at);
            return createdDate >= thirtyDaysAgo;
          }
          return false;
        })
        .map((u) => {
          let totalSpent = 0;
          let productsBought = 0;
          orders.forEach((o) => {
            if (o.user_id === u.id && o.status === "delivered") {
              totalSpent += Number(o.total_amount || 0);
              productsBought += (itemsPerOrder[o.id] || 0);
            }
          });
          return {
            ...u,
            totalSpent,
            productsBought
          };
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
      setNewCustomers(newCustomersList);
      setSalesComparison({
        thisMonth: thisMonthRevenue,
        lastMonth: lastMonthRevenue,
      });
      setMonthlyRevenue(monthlyData);
      setAvailableRevenue(availableBalance);
      setCurrentRevenue(currentBalance);
    } catch (err: any) {
      console.error("Error fetching dashboard data:", err);
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  const handleResetTopProducts = async () => {
    try {
      // Clear legacy local storage just in case
      localStorage.removeItem("topProductsHidden");
      
      await setDoc(doc(db, "store_settings", "bestsellers"), { 
        lastReset: new Date().toISOString() 
      });
      fetchTopProductsOnly();
    } catch (err) {
      console.error("Failed to reset top products:", err);
    }
  };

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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-4xl font-serif font-bold mb-2">
                Dashboard
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-primary-100">
                Welcome back! Here's what's happening with your store today.
              </p>
            </div>
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl backdrop-blur-md transition-all flex items-center justify-center gap-2 text-sm font-medium border border-white/20 self-start sm:self-center"
            >
              <FiTrendingUp className={`${loading ? 'animate-pulse' : ''}`} />
              {loading ? "Updating..." : "Refresh Stats"}
            </button>
          </div>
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
          to="/admin/low-stock"
        />
      </div>

      {/* Sales Comparison & Revenue Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative overflow-hidden bg-white rounded-2xl p-6 shadow-xl border border-gray-100 group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
          <div className="absolute top-4 -right-4 p-8 opacity-[0.03] pointer-events-none group-hover:scale-105 transition-transform select-none">
            <span className="text-[180px] font-black font-serif text-primary-900 leading-none tracking-tighter">GH₵</span>
          </div>
          
          <div className="flex items-center justify-between mb-6">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">This Month Performance</h3>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-serif font-bold text-gray-900">Revenue</span>
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${salesGrowth >= 0 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
                  {salesGrowth >= 0 ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />}
                  <span>{Math.abs(salesGrowth).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Available Balance */}
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Available Balance</p>
            <p className="text-xs text-gray-400 mb-2">All orders excluding cancelled</p>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-medium text-primary-600">GH₵</span>
              <p className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-none">
                {availableRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100 my-4" />

          {/* Current Balance */}
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Current Balance</p>
            <p className="text-xs text-gray-400 mb-2">Delivered orders only</p>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-medium text-green-600">GH₵</span>
              <p className="text-3xl md:text-4xl font-black text-green-700 tracking-tight leading-none">
                {currentRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-5 pt-4 border-t border-gray-50 text-sm">
            <span className="text-gray-400">Prev. month:</span>
            <span className="font-semibold text-gray-600">GH₵ {salesComparison.lastMonth.toLocaleString()}</span>
          </div>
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
                  GH₵ {data.revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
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
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsResetModalOpen(true)}
                className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                title="Reset Top Products"
              >
                <FiRefreshCcw className="h-3.5 w-3.5" />
              </button>
              <Link
                to="/admin/products"
                className="text-xs md:text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap"
              >
                View All →
              </Link>
            </div>
          </h2>

          {topProducts.length === 0 ? (
            <div className="text-center py-6 md:py-8">
              <FiPackage className="h-8 w-8 md:h-12 md:w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm md:text-base text-gray-500">
                {hasTopProductsReset ? "No sales since last reset" : "No sales data yet"}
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
                <th className="text-center py-3 px-4 font-semibold text-gray-900 whitespace-nowrap">Products Bought</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900 whitespace-nowrap">Total Spent</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-900">Joined</th>
              </tr>
            </thead>
            <tbody>
              {newCustomers.length > 0 ? newCustomers.map((customer, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{customer.full_name || customer.displayName || "Unknown User"}</td>
                  <td className="py-3 px-4 text-gray-700">{customer.email}</td>
                  <td className="py-3 px-4 text-center">
                    {customer.productsBought > 0 ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 min-w-[1.5rem] justify-center">
                        {customer.productsBought}
                      </span>
                    ) : "-"}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-800 font-semibold whitespace-nowrap">
                    {customer.totalSpent > 0 ? `GH₵ ${customer.totalSpent.toFixed(2)}` : "-"}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-600">
                    {customer.created_at ? parseDate(customer.created_at).toLocaleDateString() : "N/A"}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-3 px-4 text-center text-gray-500">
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
            to="/admin/low-stock"
            className="text-sm bg-yellow-600 text-white px-3 py-1 rounded-lg hover:bg-yellow-700"
          >
            View
          </Link>
        </div>
      )}
      {/* Reset Top Products Confirmation Modal */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetTopProducts}
        title="Reset Top Products?"
        message="Are you sure you want to clear the Top Products list? This will only clear the display — your actual product and order data will not be affected."
        type="warning"
        confirmText="Yes, Clear"
        cancelText="Cancel"
      />
    </div>
  );
}
