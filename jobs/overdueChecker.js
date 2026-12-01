const cron = require("node-cron");
const Task = require("../models/task");
const { sendEmail } = require("../utils/mailer");

function startOverdueChecker(io) {
  cron.schedule("* * * * *", async () => {
    const overdueTasks = await Task.find({
      status: "pending",
      dueDate: { $lt: new Date() },
    }).populate("userId");

    for (const task of overdueTasks) {
      task.status = "overdue";
      await task.save();
      io.to(String(task.userId._id)).emit("taskOverdue", {
        taskId: task._id,
        title: task.title,
        dueDate: task.dueDate,
        status: task.status,
      });
      if (task.userId.email) {
        await sendEmail(
          task.userId.email,
          "Task overdue",
          `Your task "${task.title}" was due on ${task.dueDate.toLocaleString()} and is now overdue.`,
        );
      }
    }

    if (overdueTasks.length > 0) {
      console.log(`Marked ${overdueTasks.length} tasks as  overdue`);
    }
  });
}
module.exports = { startOverdueChecker };
