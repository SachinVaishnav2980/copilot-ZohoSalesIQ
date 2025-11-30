export function buildUIItems(agentResult) {
  const ui = [];

  // If an order exists
  if (agentResult.order) {
    ui.push({
      type: "order_status",
      data: agentResult.order
    });
  }

  // If tickets exist
  if (agentResult.actions.some(a => a.type.includes("ticket"))) {
    ui.push({
      type: "ticket_timeline",
      data: agentResult.actions
        .filter(a => a.type.includes("ticket"))
        .map(a => a.result)
    });
  }

  return ui;
}
