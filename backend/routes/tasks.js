// server/routes/tasks.js
const express = require("express");
const Task    = require("../models/Tasks.js");
const protect = require("../middleware/auth.js");

const router = express.Router();

// Sab routes protected hain — token chahiye
router.use(protect);

// ─────────────────────────────────────────
// GET /api/tasks
// Apni sab tasks lo
// ─────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.userId })
      .sort({ createdAt: -1 }); // newest pehle
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ─────────────────────────────────────────
// POST /api/tasks
// Nayi task add karo
// ─────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { text, priority, category, dueDate } = req.body;

    if (!text?.trim())
      return res.status(400).json({ message: "Task text dalo" });

    const task = await Task.create({
      userId:   req.userId,
      text:     text.trim(),
      priority: priority || "mid",
      category: category || "General",
      dueDate:  dueDate  || null,
    });

    res.status(201).json({ task });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ─────────────────────────────────────────
// PATCH /api/tasks/:id/toggle
// Done / Undone toggle karo
// ─────────────────────────────────────────
router.patch("/:id/toggle", async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task)
      return res.status(404).json({ message: "Task nahi mili" });

    task.done = !task.done;
    await task.save();

    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ─────────────────────────────────────────
// PATCH /api/tasks/:id
// Task update karo (text, priority, category, dueDate)
// ─────────────────────────────────────────
router.patch("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task)
      return res.status(404).json({ message: "Task nahi mili" });

    const { text, priority, category, dueDate } = req.body;
    if (text)     task.text     = text.trim();
    if (priority) task.priority = priority;
    if (category) task.category = category;
    if (dueDate !== undefined) task.dueDate = dueDate;

    await task.save();
    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ─────────────────────────────────────────
// DELETE /api/tasks/:id
// Task delete karo
// ─────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task)
      return res.status(404).json({ message: "Task nahi mili" });

    res.json({ message: "Task delete ho gayi" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;