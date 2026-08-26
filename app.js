require("dotenv").config();
const express = require("express");
const { connectToMongoDb } = require("./db");

const app = express();
const PORT = process.env.PORT || 8000;

connectToMongoDb();

app.use(express.json());
app.set("view engine", "ejs");

app.get("/", (req, res) => {
  res.send("Welcome Home");
});

app.listen(PORT, () => {
  console.log(`Server listening on PORT: http://localHost:${PORT}`);
});
