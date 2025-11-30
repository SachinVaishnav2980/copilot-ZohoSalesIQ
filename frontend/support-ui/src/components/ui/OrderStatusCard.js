import "./OrderStatusCard.css";

export default function OrderStatusCard({ order }) {
  if (!order)
    return (
      <div className="order-card">
        <div className="order-title">No Order Found</div>
        <div className="order-empty">Please provide an order ID.</div>
      </div>
    );

  const stages = [
    { key: "placed", label: "Order Placed" },
    { key: "packed", label: "Packed" },
    { key: "shipped", label: "Shipped" },
    { key: "out_for_delivery", label: "Out for Delivery" },
    { key: "delivered", label: "Delivered" },
    { key: "refund_pending", label: "Refund Pending" },
    { key: "cancelled", label: "Cancelled" }
  ];

  const currentStageIndex = stages.findIndex(s => s.key === order.status);

  return (
    <div className="order-card">
      <div className="order-title">Order #{order.order_id}</div>
      <div className="order-amount">₹{order.amount}</div>

      <div className="order-timeline">
        {stages.map((stage, index) => (
          <div key={stage.key} className="order-timeline-step">
            <div
              className={`circle ${
                index <= currentStageIndex ? "active" : ""
              }`}
            ></div>
            <div className="stage-label">{stage.label}</div>
          </div>
        ))}
      </div>

      {order.tracking_id && (
        <div className="tracking">
          Tracking ID: <b>{order.tracking_id}</b>
        </div>
      )}
    </div>
  );
}
