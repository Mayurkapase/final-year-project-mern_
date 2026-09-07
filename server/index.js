const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const socketHandlers = require("./sockets/socketHandlers");

// Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const labRoutes = require("./routes/labRoutes");
const assisRoutes = require("./routes/assisRoutes");
const studentRoutes = require("./routes/studentRoutes");
const routes = require("./routes/otherRoutes");

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// Connect Database
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/lab", labRoutes);
app.use("/student", studentRoutes);
app.use("/assignment", assisRoutes);
app.use("/route", routes);
app.use("/notes", require("./routes/notesRoutes"));

app.get("/", (req, res) => {
  res.send("Hello from the backend!");
});

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});
socketHandlers(io);

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
