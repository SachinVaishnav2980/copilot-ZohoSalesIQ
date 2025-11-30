import "./TicketTimeline.css";

export default function TicketTimeline({ tickets }) {
  if (!tickets || tickets.length === 0)
    return (
      <div className="ticket-card empty">
        No tickets created yet.
      </div>
    );

  return (
    <div className="ticket-card">
      <div className="ticket-title">Support Tickets</div>

      <div className="ticket-list">
        {tickets.map((t, i) => (
          <div key={i} className="ticket-item">
            <div className="ticket-id">Ticket #{t.ticket_id}</div>
            <div className="ticket-issue">{t.issue}</div>
            <div className="ticket-time">{t.created_at}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
