const express = require("express");
const Task = require("../models/task");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// every route in this file requires a logged-in user
router.use(requireAuth);

// GET /tasks — list this user's tasks, optionally filtered by status
router.get("/", async (req, res, next) => {
  try {
    const status = req.query.status;
    const query = { userId: req.session.userId };
    if (status) {
      query.status = status;
    } else {
      query.status = { $ne: "deleted" };
    }
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.render("tasks", { tasks });
  } catch (error) {
    console.error(error);
    next(error);
  }
});

// POST /tasks — create a task
router.post("/", async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.redirect("/tasks");
    }
    const task = await Task.create({ title, userId: req.session.userId });
    res.redirect("/tasks");
  } catch (error) {
    console.error(error);
    next(error);
  }
});

// POST /tasks/:id/complete
router.post("/:id/complete", async (req, res, next) => {
  try {
    await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.session.userId },
      { status: "completed" },
    );
    res.redirect("/tasks");
  } catch (error) {
    console.error(error);
    next(error);
  }
});

// POST /tasks/:id/delete
router.post("/:id/delete", async (req, res, next) => {
  // same, but status "deleted"
  try {
    await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.session.userId,
      },
      { status: "deleted" },
    );
    res.redirect("/tasks");
  } catch (error) {
    console.error(error);
    next(error);
  }
});

module.exports = router;
