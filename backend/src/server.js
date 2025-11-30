import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import agentRoutes from "./routes/agentRoutes.js";
dotenv.config();


const app = express();

// Enhanced CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`${req.method} ${req.path}`);
  }
  next();
});

// ROUTES
import aiRoutes from "./routes/aiRoutes.js";
import botRoutes from "./routes/botRoutes.js";

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

app.use("/api/ai", aiRoutes);
app.use("/api/bot", botRoutes);
app.use("/api/agent", agentRoutes);

// Global error handler middleware - catch all errors
app.use((err, req, res, next) => {
  console.error('Express error handler:', err);
  console.error('Stack:', err.stack);
  if (!res.headersSent) {
    res.status(500).json({
      error: err.message || 'Internal server error',
      reply: "I apologize, but I encountered an error processing your request. Please try again.",
      text: "I apologize, but I encountered an error processing your request. Please try again."
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 8000;

// Global error handlers - prevent server crashes
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise);
  console.error('Reason:', reason);
  // Don't exit - keep server running
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  console.error('Stack:', error.stack);
  // Don't exit immediately - log and continue
  // Only exit if it's a critical error
  if (error.code === 'EADDRINUSE' || error.code === 'EACCES') {
    process.exit(1);
  }
});

// Error handling for server startup
const server = app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/agent`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please stop the other server or use a different port.`);
  } else {
    console.error(`❌ Server error:`, err.message);
  }
  process.exit(1);
});

// Handle server errors
server.on('error', (err) => {
  console.error('❌ Server error:', err);
});
