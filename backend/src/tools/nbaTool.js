// backend/src/tools/nbaTool.js
/**
 * Simple rule-based Next-Best-Action. In production, you can replace with ML rules.
 * Input: { customer, order, ticket, intent, sentiment, conversationContext }
 * Output: { action: "escalate/refund/ask_more_info/create_ticket", reason, payload }
 */

export function nextBestAction({ customer, order, ticket, intent, sentiment, conversationContext = "" }) {
  // Basic rules:
  // Only ask for customer info if we truly don't have a customer AND no intent to proceed
  // If customer was just created, proceed with their request
  if (!customer && intent === "unknown") {
    return { action: "ask_customer_info", reason: "No customer found and no clear intent", payload: null };
  }
  
  // If we have customer (even if just created), proceed with their request
  if (customer && intent === "unknown") {
    // Customer exists but no clear intent - create ticket to help them
    return { action: "create_ticket", reason: "Customer found, creating ticket to assist", payload: null };
  }

  if (intent === "refund" || (order && order.status === "delivered" && sentiment === "negative")) {
    return { action: "offer_refund", reason: "Negative experience with delivered order", payload: { refundAmountSuggested: 0.9 * (order?.total ?? 0) } };
  }

  if (order && order.status === "in_transit" && intent === "where_is_my_order") {
    return { action: "provide_tracking", reason: "Order is in transit", payload: { tracking: order.shipping?.tracking ?? null } };
  }

  if (ticket && ticket.status !== "closed") {
    return { action: "update_ticket", reason: "Existing open ticket", payload: { ticketId: ticket.id } };
  }

  // fallback: create ticket for manual review
  return { action: "create_ticket", reason: "No direct action found", payload: null };
}
