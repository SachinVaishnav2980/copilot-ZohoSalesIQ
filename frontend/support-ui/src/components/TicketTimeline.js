export default function TicketTimeline({ tickets }) {
  if (!tickets || tickets.length === 0) return null;

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || "";
    if (statusLower.includes("resolved") || statusLower.includes("closed")) {
      return "#10b981";
    } else if (statusLower.includes("open") || statusLower.includes("in progress")) {
      return "#3b82f6";
    } else if (statusLower.includes("pending") || statusLower.includes("waiting")) {
      return "#f59e0b";
    } else if (statusLower.includes("urgent") || statusLower.includes("critical")) {
      return "#ef4444";
    }
    return "#64748b";
  };

  return (
    <div className="ticket-timeline">
      <h4>
        <span style={{ fontSize: "20px" }}>🎫</span> Support Tickets
      </h4>
      {tickets.map((t, i) => {
        const statusColor = getStatusColor(t.status);
        return (
          <div key={i} className="ticket-item" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="ticket-header">
              <span className="ticket-id">#{t.id || t.ticket_id || `T-${i + 1}`}</span>
              <span 
                className="ticket-status" 
                style={{ 
                  color: statusColor, 
                  backgroundColor: `${statusColor}15`,
                  padding: "4px 10px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "600"
                }}
              >
                {t.status || "Open"}
              </span>
            </div>
            {t.summary && (
              <div className="ticket-summary">
                <span className="summary-label">Summary:</span>
                <span className="summary-text">{t.summary}</span>
              </div>
            )}
            {t.description && (
              <div className="ticket-description">{t.description}</div>
            )}
            {t.created_at && (
              <div className="ticket-date">
                Created: {new Date(t.created_at).toLocaleString()}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
