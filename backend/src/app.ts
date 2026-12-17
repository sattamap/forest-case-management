
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "node:path";
import fs from "node:fs";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import auditRoutes from "./routes/audit.routes.js";
import caseRoutes from "./routes/case.routes.js";
import signatureRoutes from "./routes/signature.routes.js";

const app = express();

// ========================================
// Security Middleware
// ========================================

app.use(helmet());

// ========================================
// CORS Configuration
// Development only: Vite and Express run
// on separate local ports.
//
// Production: frontend and backend share
// the same origin, so CORS is unnecessary.
// ========================================

if (process.env.NODE_ENV !== "production") {
  app.use(
    cors({
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
    }),
  );
}

// ========================================
// Body Parsing
// ========================================

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ========================================
// Cookie Parser
// ========================================

app.use(cookieParser());

// ========================================
// API Routes
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/audit-logs", auditRoutes);
app.use("/api/cases", caseRoutes);
app.use("/api/signatures", signatureRoutes);

// ========================================
// Health Check
// ========================================

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "FCMS API is running successfully!",
  });
});

// ========================================
// API 404 Handler
// ========================================

app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// ========================================
// Serve React Frontend
// ========================================

// Compiled app.js is inside backend/dist.
// Therefore ../public points to backend/public.

const frontendBuildPath = path.join(__dirname, "../public");

const frontendIndexPath = path.join(
  frontendBuildPath,
  "index.html",
);

if (fs.existsSync(frontendIndexPath)) {
  // Serve static frontend files.
  app.use(express.static(frontendBuildPath));

  // React Router fallback.
  app.get("/{*splat}", (_req, res) => {
    res.sendFile(frontendIndexPath);
  });
} else {
  console.warn(
    "Frontend build not found. React frontend is not being served.",
  );
}

export default app;
