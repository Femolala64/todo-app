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

app.listen(PORT, () => {
  console.log(`Server listening on PORT: http://localHost:${PORT}`);
});
