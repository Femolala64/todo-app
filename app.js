require("dotenv").config();
const express = require("express");
const { connectToMongoDb } = require("./db");
const session = require("express-session");
const MongoStore = require("connect-mongo");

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
    store: MongoStore.create({ mongoUrl: process.env.MONGODBSTRINGURI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 },
  }),
);
app.set("view engine", "ejs");

app.get("/", (req, res) => {
  res.send("Welcome Home");
});

app.listen(PORT, () => {
  console.log(`Server listening on PORT: http://localHost:${PORT}`);
});
