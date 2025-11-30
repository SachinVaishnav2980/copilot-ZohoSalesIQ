import { executeAgent } from "../tools/toolAgent.js";


export async function agentHandler(req, res) {
  // Set timeout to prevent hanging requests
  const timeout = setTimeout(() => {
    if (!res.headersSent) {
      res.status(504).json({
        error: "Request timeout",
        reply: "I apologize, but the request took too long to process. Please try again.",
        text: "I apologize, but the request took too long to process. Please try again."
      });
    }
  }, 30000); // 30 second timeout

  try {
    // Log incoming request for debugging
    console.log(`📨 Received request:`, { 
      message: req.body?.message?.substring(0, 50) || 'No message',
      hasContext: !!req.body?.context 
    });
    
    const { message, context } = req.body;

    if (!message) {
      clearTimeout(timeout);
      return res.status(400).json({ 
        error: "Missing message",
        text: "Please provide a message to process."
      });
    }

    console.log("🚀 Calling executeAgent...");
    const result = await executeAgent(message, context || {});
    console.log("✅ executeAgent completed, has reply:", !!result?.reply);
    
    clearTimeout(timeout);

    // Debug: Log the result to see what we're getting
    if (process.env.NODE_ENV !== 'production') {
      console.log("Agent result:", {
        hasReply: !!result?.reply,
        replyLength: result?.reply?.length || 0,
        replyPreview: result?.reply?.substring(0, 100) || 'N/A'
      });
    }

    const uiItems = [];

    // Push Order Card if order detected
    if (result && result.order) {
      uiItems.push({
        type: "order_status",
        data: result.order,
      });
    }

    // Push Order History if requested
    if (result && result.actions && result.actions.some(a => a.type === "order_history")) {
      const orderHistoryAction = result.actions.find(a => a.type === "order_history");
      uiItems.push({
        type: "order_history",
        data: orderHistoryAction.orders || [],
        count: orderHistoryAction.count || 0,
      });
    }

    // Push Tickets Card if created
    if (result && result.actions && result.actions.some(a => a.type === "create_ticket")) {
      uiItems.push({
        type: "ticket_timeline",
        data: result.actions
          .filter(a => a.type === "create_ticket")
          .map(a => a.result),
      });
    }

    // Ensure response is sent only once
    if (!res.headersSent) {
      return res.json({
        reply: result?.reply || "I apologize, but I couldn't process your request.",
        text: result?.reply || "I apologize, but I couldn't process your request.", // Keep for backward compatibility
        ui: uiItems,
        meta: {
          intent: result?.intent || "unknown",
          entities: result?.entities || {}
        }
      });
    }
  } catch (err) {
    clearTimeout(timeout);
    console.error("Agent handler error:", err);
    console.error("Error stack:", err.stack);
    
    // Ensure response is sent only once
    if (!res.headersSent) {
      return res.status(500).json({ 
        error: err.message || "Internal server error",
        reply: "I apologize, but I encountered an error processing your request. Please try again.",
        text: "I apologize, but I encountered an error processing your request. Please try again."
      });
    }
  }
}

// backend/src/controllers/agentController.js
// import { executeAgent } from "../tools/toolAgent.js";

// export async function agentHandler(req, res) {
//   try {
//     const { message, context = {} } = req.body;
//     if (!message) return res.status(400).json({ error: "Missing message" });

//     // context can include email, customerId, orderId
//     const result = await executeAgent(message, context);
//     return res.json({
//       reply: result.reply,
//       actions: result.actions,
//       ui: buildUIItems(result), // ⬅️ NEW
//       context: {
//         intent: result.intent,
//         entities: result.entities,
//       },
//     });
//   } catch (err) {
//     console.error("Agent error:", err);
//     res.status(500).json({ error: err.message });
//   }
// }
