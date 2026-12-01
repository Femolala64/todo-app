const express = require("express");
const User = require("../models/user");

const router = express.Router();

router.get("/login", (req, res) => res.render("login"));
router.get("/signup", (req, res) => res.render("signup"));

router.post("/SignUp", async (req, res, next) => {
  try {
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
      return res.status(400).json({
        status: false,
        message: "all Fields are required",
      });
    }
    const cleanUsername = username.trim().toLowerCase();
    const existingUser = await User.findOne({
      username: cleanUsername,
    });
    if (existingUser) {
      return res.status(409).json({
        status: false,
        message: "username already in use ",
      });
    }
    const user = await User.create({
      username: cleanUsername,
      password,
      email,
    });
    req.session.userId = user._id;

    res.redirect("/tasks");
  } catch (error) {
    console.error(error);
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({
        status: false,
        message: "please provide both email and password",
      });
    }
    const cleanUsername = username.trim().toLowerCase();

    const user = await User.findOne({
      username: cleanUsername,
    });
    if (!user) {
      return res.status(401).json({
        status: false,
        message: "invalid credentials",
      });
    }
    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      return res.status(401).json({
        status: false,
        message: "invalid credentials",
      });
    }
    req.session.userId = user._id;
    res.redirect("/tasks");
  } catch (error) {
    console.error(error);
    next(error);
  }
});

module.exports = router;
