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

export function calculateOrderTotal(items) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function getOrderStatusColor(status) {
  const colors = {
    pending: "badge-accent",
    processing: "badge-primary",
    shipped: "badge-info",
    delivered: "badge-success",
    cancelled: "badge-error",
  };
  return colors[status] || "badge-classic";
}

export function getOrderStatusText(status) {
  const texts = {
    pending: "Pending",
    processing: "Processing",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  return texts[status] || status;
}
