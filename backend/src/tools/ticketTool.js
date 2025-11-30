import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ticketsPath = path.join(__dirname, "../mock/tickets.json");
let tickets = JSON.parse(fs.readFileSync(ticketsPath, "utf-8"));

// ➕ Create ticket
export function createTicket(customerId, issue) {
  const ticket = {
    ticket_id: "T" + Math.floor(Math.random() * 90000 + 10000),
    customer_id: customerId,
    issue,
    status: "Open",
    created_at: new Date().toISOString()
  };

  tickets.push(ticket);
  fs.writeFileSync(ticketsPath, JSON.stringify(tickets, null, 2));

  return ticket;
}

// 🔎 Fetch ticket by ID
export function getTicket(ticketId) {
  return tickets.find(t => t.ticket_id === ticketId);
}
