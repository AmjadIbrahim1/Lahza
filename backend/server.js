// backend/server.js
const dotenv = require("dotenv");
dotenv.config({ path: "./config/config.env" });

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

const connectDB = require("./config/database");
const userRoutes = require("./routes/userRoutes");
const messageRoutes = require("./routes/messageRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// ✅ تحقق من وجود الملف قبل الاستيراد
let socketHandler;
try {
  socketHandler = require("./socket/socketHandler");
  console.log("✅ socketHandler loaded successfully");
} catch (error) {
  console.error("❌ Error loading socketHandler:", error.message);
  console.error("⚠️ Make sure the file exists at: ./socket/socketHandler.js");
  process.exit(1);
}

const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 5000;

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

// Routes
app.use("/api", userRoutes);
app.use("/api", messageRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Lahza Backend API",
    status: "running",
    timestamp: new Date().toISOString(),
  });
});

// Socket.io handler
socketHandler(io);

// Error middleware
app.use(notFound);
app.use(errorHandler);

// Start server
server.listen(port, () => {
  console.log("=".repeat(50));
  console.log(`✅ Server running on http://localhost:${port}`);
  console.log(`🔌 Socket.io ready on http://localhost:${port}`);
  console.log(`📂 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log("=".repeat(50));
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err.message);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err.message);
  process.exit(1);
});
