// src/utils/orderUtils.js
export function generateOrderNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");

  return `ORD-${year}${month}${day}-${random}`;
}

export function calculateOrderTotal(items: any[]) {
  return items.reduce((total: number, item: any) => total + (item.price || 0) * (item.quantity || 0), 0);
}

export function getOrderStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: "bg-orange-50/50 text-orange-600 border-orange-100",
    processing: "bg-primary-50/50 text-primary-600 border-primary-100",
    shipped: "bg-primary-50 text-primary-700 border-primary-200",
    delivered: "bg-emerald-50/50 text-emerald-600 border-emerald-100",
    cancelled: "bg-rose-50/50 text-rose-600 border-rose-100",
  };
  return colors[status] || "bg-neutral-50 text-neutral-600 border-neutral-100";
}

export function getOrderStatusText(status: string) {
  const texts: Record<string, string> = {
    pending: "Pending",
    processing: "Processing",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  return texts[status] || status;
}
