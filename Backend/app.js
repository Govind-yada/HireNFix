const express = require("express");
require("dotenv").config();
const path = require("path");
const fs = require("fs");
const dns = require("dns");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const port = process.env.PORT || 8080;

app.set("trust proxy", 1);

const authRoutes = require("./routes/authRoutes/allauthroutes.js");
const profileRoutes = require("./routes/platformroutes/profiledata.js");
const bookingRoutes = require("./routes/platformroutes/bookingroutes.js");
const searchRoutes = require("./routes/platformroutes/serchroutes.js");
const paymentRoutes = require("./routes/platformroutes/paymentroutes");
const reviewRoutes = require("./routes/platformroutes/reviewRoutes");
const usermediaRoutes = require("./routes/platformroutes/usermedia");
const notificationRoutes = require("./routes/platformroutes/notificationRoutes");
const ExpressError = require("./utils/error/expresserror.js");

const allowedOrigins = [
  ...(process.env.FRONT_END_URL || "http://localhost:5173").split(","),
  process.env.RENDER_EXTERNAL_URL || "",
]
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const corsOriginValidator = (origin, callback) => {
  if (!origin) return callback(null, true);
  const normalized = origin.replace(/\/+$/, "");
  if (allowedOrigins.includes(normalized) || allowedOrigins.includes("*")) {
    return callback(null, true);
  }
  return callback(null, false);
};

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: corsOriginValidator,
    credentials: true,
  })
);

const dbUrl = process.env.ATLAS_DBURL || process.env.MONGODB_URI;
async function main() {
  if (!dbUrl) {
    console.warn("Warning: ATLAS_DBURL is not set; skipping MongoDB connection.");
    return;
  }
  try {
    await mongoose.connect(dbUrl);
    console.log("Connected to MongoDB Atlas");
  } catch (e) {
    const isSrvDnsIssue =
      /query(Txt|Srv)|ETIMEOUT|ESERVFAIL|ENOTFOUND/i.test(e?.message || "");
    if (isSrvDnsIssue && dbUrl.startsWith("mongodb+srv://")) {
      try {
        console.warn("MongoDB SRV DNS lookup failed with system DNS; retrying with public DNS (8.8.8.8, 1.1.1.1)...");
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await mongoose.connect(dbUrl);
        console.log("Connected to MongoDB Atlas (via fallback DNS)");
        return;
      } catch (retryErr) {
        console.error("MongoDB connection error after DNS fallback:", retryErr);
        return;
      }
    }
    console.error("MongoDB connection error:", e);
  }
}
main();

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: corsOriginValidator,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("register", (userId) => {
    if (userId) {
      onlineUsers.set(userId.toString(), socket.id);
      console.log("Registered user:", userId);
    }
  });

  socket.on("disconnect", () => {
    for (let [userId, id] of onlineUsers.entries()) {
      if (id === socket.id) onlineUsers.delete(userId);
    }
    console.log("User disconnected:", socket.id);
  });
});

app.set("io", io);
app.set("onlineUsers", onlineUsers);

app.use("/", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api", searchRoutes);
app.use("/api", paymentRoutes);
app.use("/api", reviewRoutes);
app.use("/api/userMedia", usermediaRoutes);
app.use("/api/notifications", notificationRoutes);

const frontendDistPath = path.resolve(__dirname, "..", "Frontend", "dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

if (fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));
  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      !req.path.startsWith("/api") &&
      !req.path.startsWith("/socket.io") &&
      req.path !== "/health"
    ) {
      return res.sendFile("index.html", { root: frontendDistPath });
    }
    return next();
  });
} else {
  app.get("/", (req, res) => {
    res.send("App is listening");
  });
}

app.use((err, req, res, next) => {
  const { status = 500, message = "Some Internal Error" } = err;

  if (!(err instanceof ExpressError)) {
    console.error("Unhandled Error:", err);
  }

  res.status(status).json({ error: message });
});

server.listen(port, () => console.log(`Server running on port ${port}`));
