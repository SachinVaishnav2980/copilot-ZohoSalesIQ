import "./JudgeDashboard.css";
import OrderStatusCard from "./OrderStatusCard";
import TicketTimeline from "./TicketTimeline";

export default function JudgeDashboard({ logs }) {
  const last = logs[logs.length - 1] || {};

  return (
    <div className="dash-container">

      <div className="dash-section">
        <div className="dash-title">🧠 Last Intent</div>
        <pre className="dash-box">{last.intent || "N/A"}</pre>
      </div>

      <div className="dash-section">
        <div className="dash-title">🔍 Extracted Entities</div>
        <pre className="dash-box">{JSON.stringify(last.entities, null, 2)}</pre>
      </div>

      <div className="dash-section">
        <div className="dash-title">📦 Order Status</div>
        <OrderStatusCard order={last.order} />
      </div>

      <div className="dash-section">
        <div className="dash-title">🎫 Tickets</div>
        <TicketTimeline tickets={last.tickets || []} />
      </div>

      <div className="dash-section">
        <div className="dash-title">🤖 Actions Executed</div>
        <pre className="dash-box">{JSON.stringify(last.actions, null, 2)}</pre>
      </div>

      <div className="dash-section">
        <div className="dash-title">💬 Last Message</div>
        <pre className="dash-box">{last.message || "N/A"}</pre>
      </div>
    </div>
  );
}
