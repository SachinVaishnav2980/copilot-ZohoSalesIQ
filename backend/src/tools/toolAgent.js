// backend/src/tools/toolAgent.js
import { generateAnswer } from "../langchain/llm.js";
import { getCustomer, createOrUpdateCustomer } from "./crmTool.js";
import { getOrderById, getOrdersForCustomer, updateOrderStatus, createOrder } from "./orderTool.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Import orders for cross-referencing
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ordersPath = path.join(__dirname, "../mock/orders.json");
let orders = JSON.parse(fs.readFileSync(ordersPath, "utf-8"));
import { createTicket, getTicket } from "./ticketTool.js";
import { nextBestAction } from "./nbaTool.js";
import { SYSTEM_PROMPT } from "../langchain/systemPrompt.js";

/**
 * executeAgent(userRequest, userContext)
 */
export async function executeAgent(userRequest, userContext = {}) {
  try {
  // 1️⃣ Extract Intent + Entities (ask LLM to return JSON only)
  const extractPrompt = `
${SYSTEM_PROMPT}

Extract intent and entities from this user message.
Respond ONLY as pure JSON.

Message:
"${userRequest}"

Format:
{
  "intent": "one-word-intent",
  "entities": {
    "email": "...", 
    "order_id": "...",
    "ticket_id": "..."
  },
  "sentiment": "neutral|positive|negative"  // optional
}
`;
  let parsed;
  try {
    const raw = await generateAnswer(extractPrompt);
    // Try to extract JSON from response if it's wrapped in text
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : raw;
    parsed = JSON.parse(jsonStr);
  } catch (err) {
    // If parsing fails, use defaults
    parsed = { intent: "unknown", entities: {} };
  }

  const intent = parsed.intent || "unknown";
  const entities = parsed.entities || {};

  // 2️⃣ Customer Resolution (email or customer_id)
  let customer = null;
  const customerIdentifier =
    userContext.customerId ||
    userContext.email ||
    entities.email ||
    entities.customer_id;

  if (customerIdentifier) {
    try {
      customer = getCustomer(customerIdentifier);
      
      if (customer && process.env.NODE_ENV !== 'production') {
        console.log(`✅ Customer found: ${customer.name} (${customer.email})`);
      } else if (!customer && process.env.NODE_ENV !== 'production') {
        console.log(`⚠️ Customer lookup failed for: "${customerIdentifier}"`);
        console.log(`   This could mean:`);
        console.log(`   - Email/ID doesn't exist in our system`);
        console.log(`   - Typo in the provided information`);
        console.log(`   - Customer needs to be added to the system`);
        
        // Try to find customer via order if order ID was provided
        if (entities.order_id || userContext.orderId) {
          const orderId = entities.order_id || userContext.orderId;
          const order = getOrderById(orderId);
          if (order && order.customer_id) {
            customer = getCustomer(order.customer_id);
            if (customer) {
              console.log(`✅ Found customer via order lookup: ${customer.email}`);
            }
          }
        }
      }
    } catch (e) {
      console.error("Error looking up customer:", e.message);
      customer = null;
    }
  }

  // 3️⃣ Order Resolution (with cross-referencing)
  let order = null;
  let orderId =
    userContext.orderId ||
    entities.order_id ||
    entities.orderId;

  // Normalize order ID from various formats
  if (orderId) {
    // Clean up order ID format
    orderId = orderId.toString()
      .toUpperCase()
      .trim()
      .replace(/^ORDER[#\s]*/i, '')
      .replace(/^ORD[#\s]*/i, '')
      .replace(/^#/, '')
      .trim();
  }

  if (orderId) {
    try {
      order = getOrderById(orderId);
      
      // If order found but no customer, try to get customer from order
      if (order && !customer && order.customer_id) {
        customer = getCustomer(order.customer_id);
        if (customer && process.env.NODE_ENV !== 'production') {
          console.log(`✅ Found customer via order: ${customer.email}`);
        }
      }

      // If order not found but we have customer, try to find their orders
      if (!order && customer) {
        const customerOrders = getOrdersForCustomer(customer.id);
        if (customerOrders.length > 0) {
          // If user asked about order history, use all orders
          if (intent === "order_history" || userRequest.toLowerCase().includes("order history") || userRequest.toLowerCase().includes("my orders")) {
            order = customerOrders[0]; // Use first order as primary, but we'll return all
          } else if (process.env.NODE_ENV !== 'production') {
            console.log(`ℹ️ Order "${orderId}" not found, but customer has ${customerOrders.length} order(s)`);
          }
        }
      }

      if (!order && process.env.NODE_ENV !== 'production') {
        console.log(`⚠️ Order lookup failed for: "${orderId}"`);
        console.log(`   Available orders:`, orders.map(o => o.order_id).join(', '));
      } else if (order && process.env.NODE_ENV !== 'production') {
        console.log(`✅ Order found: ${order.order_id} (Status: ${order.status})`);
      }
    } catch (e) {
      console.error("Error looking up order:", e.message);
      order = null;
    }
  }

  // 4️⃣ Auto-create customer/order if not found but we have enough info
  // Extract name from entities or user request
  let extractedName = entities.name || 
                      (userRequest.match(/(?:name|i'm|i am|this is|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i)?.[1]) ||
                      null;

  // Track if we're creating new records
  let customerCreated = false;
  let orderCreated = false;

  // If customer not found but we have email/name, create new customer
  if (!customer && (entities.email || extractedName)) {
    try {
      const customerEmail = entities.email || userContext.email || null;
      const customerName = extractedName || entities.name || null;
      
      // Only create if we have at least email OR name, and they're valid strings
      if ((customerEmail && typeof customerEmail === 'string' && customerEmail.trim()) || 
          (customerName && typeof customerName === 'string' && customerName.trim())) {
        customer = createOrUpdateCustomer({
          name: (customerName && customerName.trim()) ? customerName.trim() : "Customer",
          email: (customerEmail && customerEmail.trim()) ? customerEmail.trim() : null,
          phone: entities.phone || null,
          orderId: orderId || null
        });
        
        if (customer) {
          customerCreated = true;
          // Reload customers array to get updated list
          customers = JSON.parse(fs.readFileSync(path.join(__dirname, "../mock/customers.json"), "utf-8"));
          
          if (process.env.NODE_ENV !== 'production') {
            console.log(`✅ Created new customer record: ${customer.name} (${customer.id})`);
          }
        }
      }
    } catch (e) {
      console.error("Error creating customer:", e.message);
    }
  }

  // If order not found but we have order ID and customer, create new order
  if (!order && orderId && customer) {
    try {
      order = createOrder({
        orderId: orderId,
        customerId: customer.id,
        status: "Pending",
        items: entities.items || [],
        amount: entities.amount || 0,
        trackingId: entities.tracking_id || null
      });
      
      if (order) {
        orderCreated = true;
        // Reload orders array to get updated list
        orders = JSON.parse(fs.readFileSync(path.join(__dirname, "../mock/orders.json"), "utf-8"));
        
        if (process.env.NODE_ENV !== 'production') {
          console.log(`✅ Created new order record: ${order.order_id} for ${customer.name}`);
        }
      }
    } catch (e) {
      console.error("Error creating order:", e.message);
    }
  }

  // 5️⃣ Ticket Resolution
  let ticket = null;
  if (entities.ticket_id) {
    try {
      ticket = getTicket(entities.ticket_id);
    } catch (e) {
      ticket = null;
    }
  }

  // 6️⃣ Determine Next Best Action
  const nba = nextBestAction({
    customer,
    order,
    ticket,
    intent,
    sentiment: parsed.sentiment ?? "neutral",
  });

  const actions = [];

  // 7️⃣ Execute Actions (using JSON mock tools)
  try {
    // Handle order history request
    if ((intent === "order_history" || userRequest.toLowerCase().includes("order history") || userRequest.toLowerCase().includes("my orders")) && customer) {
      const customerOrders = getOrdersForCustomer(customer.id);
      if (customerOrders.length > 0) {
        actions.push({ 
          type: "order_history", 
          orders: customerOrders,
          count: customerOrders.length
        });
      } else {
        actions.push({ 
          type: "order_history", 
          orders: [],
          count: 0,
          message: "You don't have any orders yet."
        });
      }
    } else if (nba.action === "create_ticket") {
      const t = createTicket(
        customer ? customer.id : null,
        entities.summary ?? `Support request: ${intent}`
      );
      actions.push({ type: "ticket_created", ticket: t });
    } else if (nba.action === "offer_refund") {
      if (order) {
        const updated = updateOrderStatus(order.order_id, "refund_pending");
        actions.push({ type: "order_updated", updated });
      }
      const t = createTicket(
        customer ? customer.id : null,
        "Refund requested by user"
      );
      actions.push({ type: "ticket_created", ticket: t });
    } else if (nba.action === "provide_tracking") {
      actions.push({
        type: "tracking_info",
        tracking_id: order?.tracking_id || null,
      });
    } else if (nba.action === "ask_customer_info") {
      // Only ask for info if we truly don't have customer
      // If customer was just created, proceed with their request instead
      if (!customer) {
        actions.push({ type: "ask_customer_info" });
      } else {
        // Customer exists (even if just created), proceed with their request
        const t = createTicket(
          customer.id,
          entities.summary ?? `Support request: ${intent}`
        );
        actions.push({ type: "ticket_created", ticket: t });
      }
    } else if (nba.action === "update_ticket") {
      if (ticket) {
        // our mock ticketTool may not have update — fallback to note action
        actions.push({ type: "ticket_update_requested", ticketId: ticket.ticket_id });
      } else {
        const t = createTicket(customer ? customer.id : null, "Follow-up required");
        actions.push({ type: "ticket_created", ticket: t });
      }
    } else {
      const t = createTicket(
        customer ? customer.id : null,
        `General support query: ${intent}`
      );
      actions.push({ type: "ticket_created", ticket: t });
    }
  } catch (err) {
    actions.push({ type: "error", error: String(err) });
  }

  // 8️⃣ Generate Final Human Response (using system prompt)
  const actionSummary = JSON.stringify(actions, null, 2);
  
  // Build context message for better handling with validation status
  let contextInfo = "";
  
  // Use the flags we set during creation
  const wasCustomerCreated = customerCreated;
  const wasOrderCreated = orderCreated;
  
  // Check customer status
  if (customer) {
    
    if (wasCustomerCreated) {
      contextInfo = `\n✅ NEW CUSTOMER CREATED: ${customer.name} (${customer.email || 'No email'}, ID: ${customer.id}). You've successfully saved their information. Thank them for providing their details and proceed to help them.`;
    } else {
      contextInfo = `\n✅ Customer VERIFIED: ${customer.name} (${customer.email}, ID: ${customer.id}). You can proceed with confidence.`;
    }
  } else {
    // Determine what information we still need
    const hasEmail = !!(entities.email || userContext.email);
    const hasName = !!extractedName;
    
    if (hasEmail || hasName) {
      contextInfo = `\n⚠️ Customer not found, but we have some information.`;
      if (!hasEmail) {
        contextInfo += ` Please ask for their email address.`;
      }
      if (!hasName) {
        contextInfo += ` Please ask for their full name.`;
      }
      contextInfo += ` Once you have name and email, we can create their account.`;
    } else {
      contextInfo = `\n⚠️ IMPORTANT: We don't have customer information. Politely ask for their name and email address so we can help them better. You can say: "To help you better, could you please provide your name and email address?"`;
    }
  }

  // Order validation status
  if (order) {
    if (wasOrderCreated) {
      contextInfo += `\n✅ NEW ORDER RECORDED: ${order.order_id} for ${customer?.name || 'customer'}. You've saved this order information for future reference.`;
    } else {
      contextInfo += `\n✅ Order VERIFIED: ${order.order_id} (Status: ${order.status}, Amount: $${order.amount || 'N/A'}).`;
      if (order.tracking_id) {
        contextInfo += ` Tracking ID: ${order.tracking_id}.`;
      }
    }
  } else if (entities.order_id || userContext.orderId) {
    const providedOrderId = entities.order_id || userContext.orderId;
    
    if (customer) {
      contextInfo += `\n⚠️ Order "${providedOrderId}" not found in our system.`;
      const customerOrders = getOrdersForCustomer(customer.id);
      if (customerOrders.length > 0) {
        const orderIds = customerOrders.map(o => o.order_id).join(', ');
        contextInfo += ` However, this customer has ${customerOrders.length} order(s): ${orderIds}. Ask if they meant one of those, or if this is a new order, we can record it.`;
      } else {
        contextInfo += ` Since this customer is new, you can create a record for this order. Let them know: "I've saved your information. I'll record this order (${providedOrderId}) and our team will look into it."`;
      }
    } else {
      contextInfo += `\n⚠️ Order "${providedOrderId}" mentioned but we need customer information first. Ask for name and email before we can proceed with the order.`;
    }
  }

  const assistantPrompt = `
${SYSTEM_PROMPT}

You are an agent assistant. The user asked:
"""${userRequest}"""

Customer:
${customer ? JSON.stringify({ id: customer.id, name: customer.name, email: customer.email }) : "Not found in system"}
${!customer && (entities.email || entities.customer_id) ? `\nNote: Customer provided ${entities.email || entities.customer_id} but was not found.` : ""}

Order:
${order ? JSON.stringify({ order_id: order.order_id, status: order.status, amount: order.amount }) : "Not found in system"}
${!order && entities.order_id ? `\nNote: Order ID "${entities.order_id}" was provided but not found.` : ""}

Actions performed:
${actionSummary}
${contextInfo}

Write a clear, friendly support message (3–5 short sentences) explaining what was done and next steps.

${wasCustomerCreated ? "CRITICAL: The customer was just created in our system. You MUST acknowledge this briefly (e.g., 'Thanks! I've saved your information.') and then IMMEDIATELY proceed to help with their ACTUAL REQUEST. Do NOT keep asking for more information - they've already provided it. Look at the user's original message and address what they're asking for." : ""}
${wasOrderCreated ? "IMPORTANT: The order was just recorded. Acknowledge it briefly, then proceed to help with their request." : ""}
${!customer && (entities.email || extractedName) ? "IMPORTANT: We have some customer information but it's incomplete. Politely ask for the missing details (name if we have email, or email if we have name) so we can create their account. Ask ONLY for the missing piece, not everything again." : ""}
${!customer && !entities.email && !extractedName && !wasCustomerCreated ? "IMPORTANT: We don't have customer information yet. Politely ask: 'To help you better, could you please provide your name and email address?'" : ""}
${!order && entities.order_id && customer ? "IMPORTANT: The order ID was provided but not found. Since we have the customer's information, you can offer to record this order for them. Say something like: 'I've saved your information. I'll record this order and our team will investigate.'" : ""}
${!order && entities.order_id && !customer ? "IMPORTANT: Order ID was mentioned but we need customer information first. Ask for name and email before we can proceed." : ""}

CRITICAL INSTRUCTIONS:
- If customer was just created (wasCustomerCreated = true), DO NOT ask for more information. They've already provided it.
- Look at the user's original message: "${userRequest}"
- Address their actual question or concern. If they asked about an order, help with that. If they have a complaint, address it. If they need help, provide it.
- Be proactive: Don't just collect info and stop - actually help them with their request!
`;

  let reply;
  try {
    console.log("🤖 Generating reply with LLM...");
    reply = await generateAnswer(assistantPrompt);
    // Ensure we have a valid reply string
    if (!reply || typeof reply !== 'string') {
      console.warn("Generated reply is invalid:", { type: typeof reply, value: reply });
      reply = "I understand your request. Let me help you with that.";
    }
    // Trim whitespace and ensure it's not empty
    reply = reply.trim();
    if (!reply) {
      reply = "I understand your request. Let me help you with that.";
    }
    console.log("✅ Reply generated successfully, length:", reply.length);
  } catch (err) {
    console.error("❌ Error generating reply:", err);
    console.error("Error stack:", err.stack);
    reply = "I apologize, but I'm having trouble processing your request right now. Please try again or contact support for assistance.";
  }

  return {
    reply,
    actions: actions || [],
    intent: intent || "unknown",
    entities: entities || {},
    customer: customer || null,
    order: order || null,
    ticket: ticket || null,
  };
  } catch (err) {
    // Catch any unhandled errors in executeAgent
    console.error("❌ Critical error in executeAgent:", err);
    console.error("Error stack:", err.stack);
    // Return a safe fallback response
    return {
      reply: "I apologize, but I encountered an error processing your request. Please try again or rephrase your question.",
      actions: [],
      intent: "error",
      entities: {},
      customer: null,
      order: null,
      ticket: null,
    };
  }
}



//     // backend/src/tools/toolAgent.js
// import { generateAnswer } from "../langchain/llm.js";
// import * as crmTool from "./crmTool.js";
// import * as orderTool from "./orderTool.js";
// import * as ticketTool from "./ticketTool.js";
// import { nextBestAction } from "./nbaTool.js";

// /**
//  * executeAgent( userRequest, userContext )
//  * userContext may include { email, customerId, orderId, conversation }
//  *
//  * Returns structured result: { reply, actions: [...] }
//  */
// export async function executeAgent(userRequest, userContext = {}) {
//   // 1. Quick intent + entity extraction by LLM
//   const extractPrompt = `
// You are an assistant that extracts intent and entities from a user request.
// Return a JSON object with keys: intent (one word), entities (object).
// User request: """${userRequest}"""
// Respond ONLY with valid JSON.
// `;
//   const extraction = await generateAnswer(extractPrompt);

//   let parsed;
//   try {
//     parsed = JSON.parse(extraction);
//   } catch (e) {
//     // If parsing fails, fallback to naive detection
//     parsed = { intent: "unknown", entities: {} };
//   }

//   const intent = parsed.intent ?? "unknown";
//   const entities = parsed.entities ?? {};

//   // 2. Resolve customer
//   let customer = null;
//   if (userContext.customerId) {
//     customer = await crmTool.getCustomerById(userContext.customerId);
//   } else if (userContext.email || entities.email) {
//     const email = userContext.email ?? entities.email;
//     customer = await crmTool.getCustomerByEmail(email);
//   }

//   // 3. Resolve order
//   let order = null;
//   const orderId = userContext.orderId ?? entities.order_id ?? entities.orderId;
//   if (orderId) order = await orderTool.getOrderById(orderId);

//   // 4. Resolve ticket if present
//   let ticket = null;
//   if (entities.ticket_id || entities.ticketId) {
//     ticket = await ticketTool.getTicket(entities.ticket_id ?? entities.ticketId);
//   }

//   // 5. Next best action
//   const nba = nextBestAction({ customer, order, ticket, intent, sentiment: parsed.sentiment ?? "neutral" });

//   const actions = [];

//   // Execute final action safely
//   if (nba.action === "create_ticket") {
//     const t = await ticketTool.createTicket({
//       customer_id: customer?.id ?? null,
//       order_id: order?.id ?? null,
//       summary: entities.summary ?? `Support request: ${intent}`,
//       description: userRequest,
//       priority: entities.priority ?? "normal",
//     });
//     actions.push({ type: "create_ticket", result: t });
//   } else if (nba.action === "offer_refund") {
//     // Here we update order status to 'refund_pending' and create ticket
//     if (order) {
//       const updated = await orderTool.updateOrderStatus(order.id, "refund_pending");
//       actions.push({ type: "update_order_status", result: updated });
//     }
//     const t = await ticketTool.createTicket({
//       customer_id: customer?.id ?? null,
//       order_id: order?.id ?? null,
//       summary: "Refund suggested by agent",
//       description: `Agent suggested refund. Reason: ${nba.reason}`,
//       priority: "high",
//     });
//     actions.push({ type: "create_ticket", result: t });
//   } else if (nba.action === "provide_tracking") {
//     actions.push({ type: "provide_tracking", result: order?.shipping ?? null });
//   } else if (nba.action === "ask_customer_info") {
//     // nothing to call, agent will ask
//     actions.push({ type: "ask_customer_info" });
//   } else if (nba.action === "update_ticket") {
//     const res = await ticketTool.updateTicketStatus(ticket.id, "updated_by_agent");
//     actions.push({ type: "update_ticket", result: res });
//   } else {
//     // fallback: create ticket
//     const t = await ticketTool.createTicket({
//       customer_id: customer?.id ?? null,
//       order_id: order?.id ?? null,
//       summary: `Follow-up required for: ${intent}`,
//       description: userRequest,
//       priority: "normal",
//     });
//     actions.push({ type: "create_ticket", result: t });
//   }

//   // 6. Build the final assistant reply using LLM and context of actions
//   const actionSummary = JSON.stringify(actions, null, 2);
//   const assistantPrompt = `
// You are an agent assistant. The user asked:
// """${userRequest}"""

// Context:
// Customer: ${customer ? JSON.stringify({ id: customer.id, name: customer.name, email: customer.email }) : "Not found"}
// Order: ${order ? JSON.stringify({ id: order.id, status: order.status, total: order.total }) : "Not found"}

// Actions performed:
// ${actionSummary}

// Write a human-friendly reply explaining what was done and next steps.
// `;
//   const reply = await generateAnswer(assistantPrompt);

//   return { reply, actions, intent, entities };
// }
