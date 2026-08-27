const express = require("express");
const User = require("../models/user");

const router = express.Router();

router.post("/signUp", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.create({ username, password });
    req.session.userId = user._id;
    res.redirect("/tasks");
  } catch (error) {
    console.log(error);
    next(error);
  }
});

module.exports = router;
