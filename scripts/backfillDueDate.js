require("dotenv").config();
const mongoose = require("mongoose");
const Task = require("../models/task");

(async () => {
  await mongoose.connect(process.env.MONGODBSTRINGURI);

  const sevenDaysOut = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const result = await Task.updateMany(
    { dueDate: { $exists: false } },
    { $set: { dueDate: sevenDaysOut } },
  );

  console.log("Tasks updated:", result.modifiedCount);
  await mongoose.disconnect();
})();
