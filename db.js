require("dotenv").config();
const mongoose = require("mongoose");

const MONGODBSTRINGURI = process.env.MONGODBSTRINGURI;

const connectToMongoDb = async function () {
  try {
    await mongoose.connect(MONGODBSTRINGURI);
    console.log("Succesfully connected to MongoDb");
  } catch (error) {
    console.log(error);
  }
};

module.exports = { connectToMongoDb };
