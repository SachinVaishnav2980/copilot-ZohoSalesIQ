import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ordersPath = path.join(__dirname, "../mock/orders.json");
let orders = JSON.parse(fs.readFileSync(ordersPath, "utf-8"));

// 🔎 Get order by ID (handles various formats: "ORD123", "order#123", "123", etc.)
export function getOrderById(orderId) {
  if (!orderId) return null;

  // Normalize order ID - remove common prefixes and whitespace
  const normalized = orderId.toString()
    .toUpperCase()
    .trim()
    .replace(/^ORDER[#\s]*/i, '')  // Remove "order#", "order ", etc.
    .replace(/^ORD[#\s]*/i, '')    // Remove "ord#", "ord ", etc.
    .replace(/^#/, '')              // Remove leading #
    .trim();

  // Try exact match first
  let order = orders.find(o => 
    o.order_id.toUpperCase() === normalized ||
    o.order_id.toUpperCase() === orderId.toUpperCase().trim()
  );

  // If not found, try partial match (just the number part)
  if (!order && /^\d+$/.test(normalized)) {
    order = orders.find(o => {
      const orderNum = o.order_id.replace(/[^\d]/g, '');
      return orderNum === normalized;
    });
  }

  // If still not found, try finding by customer email/ID if provided
  // This would require customer context - handled in toolAgent

  return order || null;
}

// 🔎 Get all orders for a customer
export function getOrdersForCustomer(customerId) {
  return orders.filter(o => o.customer_id === customerId);
}

// 🔄 Update order status
export function updateOrderStatus(orderId, newStatus) {
  const order = orders.find(o => o.order_id === orderId);
  if (!order) return null;

  order.status = newStatus;

  fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2));
  return order;
}

// ➕ Create new order (for customers not in system)
export function createOrder({ orderId, customerId, status, items, amount, trackingId }) {
  // Normalize order ID
  let normalizedOrderId = orderId;
  if (orderId) {
    normalizedOrderId = orderId.toString()
      .toUpperCase()
      .trim()
      .replace(/^ORDER[#\s]*/i, '')
      .replace(/^ORD[#\s]*/i, '')
      .replace(/^#/, '')
      .trim();
    
    // If it's just a number, prefix with ORD
    if (/^\d+$/.test(normalizedOrderId)) {
      normalizedOrderId = `ORD${normalizedOrderId}`;
    }
  } else {
    // Generate new order ID
    const maxNum = orders.reduce((max, o) => {
      const num = parseInt(o.order_id.replace(/[^\d]/g, '')) || 0;
      return Math.max(max, num);
    }, 123);
    normalizedOrderId = `ORD${maxNum + 1}`;
  }

  // Check if order already exists
  const existing = getOrderById(normalizedOrderId);
  if (existing) {
    return existing;
  }

  const newOrder = {
    order_id: normalizedOrderId,
    customer_id: customerId || null,
    status: status || "Pending",
    items: items || [],
    amount: amount || 0,
    tracking_id: trackingId || null
  };

  orders.push(newOrder);
  fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2));

  if (process.env.NODE_ENV !== 'production') {
    console.log(`✅ New order created: ${newOrder.order_id} for customer ${customerId || 'Unknown'}`);
  }

  return newOrder;
}
