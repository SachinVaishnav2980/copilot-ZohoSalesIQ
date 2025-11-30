export default function OrderStatusCard({ order }) {
  if (!order) return null;

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || "";
    if (statusLower.includes("delivered") || statusLower.includes("completed")) {
      return "#10b981";
    } else if (statusLower.includes("shipped") || statusLower.includes("processing")) {
      return "#3b82f6";
    } else if (statusLower.includes("pending") || statusLower.includes("ordered")) {
      return "#f59e0b";
    } else if (statusLower.includes("cancelled") || statusLower.includes("refunded")) {
      return "#ef4444";
    }
    return "#64748b";
  };

  const statusColor = getStatusColor(order.status);

  return (
    <div className="order-card">
      <h4>
        <span style={{ fontSize: "20px" }}>📦</span> Order Status
      </h4>
      <div className="order-info">
        <div className="info-row">
          <span className="info-label">Order ID:</span>
          <span className="info-value">{order.id || order.order_id || "N/A"}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Status:</span>
          <span 
            className="info-value status-badge" 
            style={{ color: statusColor, backgroundColor: `${statusColor}15` }}
          >
            {order.status || "Unknown"}
          </span>
        </div>
        {order.amount && (
          <div className="info-row">
            <span className="info-label">Amount:</span>
            <span className="info-value">${order.amount}</span>
          </div>
        )}
        {order.shipping?.tracking_id && (
          <div className="info-row">
            <span className="info-label">Tracking:</span>
            <span className="info-value tracking-link">{order.shipping.tracking_id}</span>
          </div>
        )}
        {order.date && (
          <div className="info-row">
            <span className="info-label">Date:</span>
            <span className="info-value">{new Date(order.date).toLocaleDateString()}</span>
          </div>
        )}
      </div>
    </div>
  );
}
