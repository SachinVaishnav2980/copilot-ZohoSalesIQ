import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Resolve file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const customersPath = path.join(__dirname, "../mock/customers.json");
let customers = JSON.parse(fs.readFileSync(customersPath, "utf-8"));

// 🔎 Get customer by email OR ID (with improved matching)
export function getCustomer(identifier) {
  if (!identifier) return null;

  const value = identifier.toString().toLowerCase().trim();

  // Try exact match first (email or ID)
  let customer = customers.find(
    c =>
      (c.email && c.email.toLowerCase() === value) ||
      (c.id && c.id.toLowerCase() === value)
  );

  // If not found, try partial email match (before @) - handles typos like "sachin@123" vs "sachin@example.com"
  if (!customer && value.includes('@')) {
    const emailPrefix = value.split('@')[0].toLowerCase();
    customer = customers.find(
      c => {
        if (!c.email) return false;
        const customerEmailPrefix = c.email.toLowerCase().split('@')[0];
        return customerEmailPrefix === emailPrefix;
      }
    );
  }

  // If still not found, try fuzzy name matching (if identifier looks like a name)
  if (!customer && !value.includes('@') && !value.includes('cust')) {
    const nameParts = value.split(/\s+/);
    if (nameParts.length >= 2) {
      customer = customers.find(c => {
        if (!c.name) return false;
        const customerName = c.name.toLowerCase();
        return nameParts.every(part => customerName.includes(part));
      });
    }
  }

  return customer || null;
}

// 🔍 Find customer by order ID (cross-reference)
export function getCustomerByOrderId(orderId) {
  // This requires importing orderTool - we'll handle it in toolAgent to avoid circular deps
  return null; // Placeholder
}

// ➕ Add new customer (creates if doesn't exist)
export function addCustomer({ id, name, email, phone }) {
  // Generate ID if not provided
  if (!id) {
    const maxId = customers.reduce((max, c) => {
      const num = parseInt(c.id.replace(/[^\d]/g, '')) || 0;
      return Math.max(max, num);
    }, 100);
    id = `CUST${maxId + 1}`;
  }

  // Check if customer already exists
  const existing = getCustomer(email) || getCustomer(id);
  if (existing) {
    return existing;
  }

  const newCustomer = { 
    id, 
    name: name || "Unknown", 
    email: email || null, 
    phone: phone || null 
  };
  
  customers.push(newCustomer);
  fs.writeFileSync(customersPath, JSON.stringify(customers, null, 2));
  
  if (process.env.NODE_ENV !== 'production') {
    console.log(`✅ New customer created: ${newCustomer.name} (${newCustomer.id})`);
  }
  
  return newCustomer;
}

// 🔄 Create or update customer from conversation data
export function createOrUpdateCustomer({ name, email, phone, orderId }) {
  // Try to find existing customer first
  let customer = null;
  
  // Only search if email is a valid string
  if (email && typeof email === 'string' && email.trim()) {
    customer = getCustomer(email.trim());
  }
  
  // If not found, create new customer (need at least name or email as valid strings)
  if (!customer && ((name && typeof name === 'string' && name.trim()) || (email && typeof email === 'string' && email.trim()))) {
    customer = addCustomer({ 
      name: (name && typeof name === 'string' && name.trim()) ? name.trim() : "Customer",
      email: (email && typeof email === 'string' && email.trim()) ? email.trim() : null,
      phone: phone || null 
    });
  }
  
  return customer;
}
