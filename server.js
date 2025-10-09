import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import hpp from "hpp";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import connectDB from "./db.js";
import authRoutes from "./routes/auth.js";
import clientRoutes from "./routes/client.js";

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

// Security Middleware
app.use(helmet()); // Adds security headers
// Only sanitize body and params, not query

app.use((req, res, next) => {
  if (req.body) {
    req.body = mongoSanitize.sanitize(req.body);
  }
  if (req.params) {
    req.params = mongoSanitize.sanitize(req.params);
  }
  next();
});
// CORS Configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Rate Limiting (prevent brute force attacks)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

app.use(hpp()); // Protect against query param pollution

// Stricter rate limit for auth endpoints
// const authLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 5, // 5 login attempts per 15 minutes
//   message: "Too many login attempts, please try again later.",
// });
// app.use("/api/auth/login", authLimiter);
// app.use("/api/auth/register", authLimiter);

// Body Parser Middleware
app.use(express.json({ limit: "10mb" })); // Limit JSON payload size
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url} - IP: ${req.ip}`);
  next();
});

// Health check route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "CorporateSaathi API is running!",
    version: "1.0.0",
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: "/api/auth",
      client: "/api/clients",
    },
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/clients", clientRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
    requestedUrl: req.url,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);

  // Don't leak error details in production
  const errorResponse = {
    success: false,
    message: err.message || "Internal server error",
  };

  if (NODE_ENV === "development") {
    errorResponse.stack = err.stack;
  }

  res.status(err.status || 500).json(errorResponse);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("👋 SIGTERM received, shutting down gracefully");
  server.close(() => {
    console.log("🛑 Process terminated");
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log("\n🔥 ===================================");
  console.log(`🚀 Server running! Click to open: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${NODE_ENV}`);
  console.log(`📍 API Base URL: http://localhost:${PORT}`);
  console.log(`📝 Auth endpoints: http://localhost:${PORT}/api/auth`);
  console.log(`👥 Client endpoints: http://localhost:${PORT}/api/clients`);
  console.log("🔥 ===================================\n");
});

export default app;
