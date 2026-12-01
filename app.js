require("dotenv").config();
const express = require("express");
const { connectToMongoDb } = require("./db");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");
const errorHandler = require("./middleware/errorHandler");
const logger = require("./middleware/logger");
const { startOverdueChecker } = require("./jobs/overdueChecker");
const http = require("http");
const { Server } = require("socket.io");
const { signToken, verifyToken } = require("./utils/token");

const app = express();
const PORT = process.env.PORT || 8000;

connectToMongoDb();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient() }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 },
  }),
);

app.use("/", authRoutes);
app.set("view engine", "ejs");
app.use("/tasks", taskRoutes);
app.use(errorHandler);
app.use(logger);

app.get("/", (req, res) => {
  res.redirect("/tasks");
});
const server = http.createServer(app);
const io = new Server(server);
app.set("io", io);
startOverdueChecker(io);

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Authentication Token is missing"));
  }
  const verifiedPayload = verifyToken(token);
  if (!verifiedPayload) {
    return next(new Error("Invalid or Expired token"));
  }
  socket.userId = verifiedPayload.id;
  next();
});

io.on("connection", (socket) => {
  console.log("Socket connected for user:", socket.userId);
  socket.join(String(socket.userId));
});
server.listen(PORT, () => {
  console.log(`Server listening on PORT: http://localHost:${PORT}`);
});
