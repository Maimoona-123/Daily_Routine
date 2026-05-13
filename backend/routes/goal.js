// server/routes/goals.js
const express = require("express");
const Goal    = require("../models/Goal.js");
const protect = require("../middleware/auth.js");

const router = express.Router();
router.use(protect);

// GET /api/goals — sab goals lo
router.get("/", async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ goals });
  } catch { res.status(500).json({ message: "Server error" }); }
});

// POST /api/goals — naya goal banao
router.post("/", async (req, res) => {
  try {
    const { title, category, colorHex, deadline, priority, progress, why, milestones } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: "Title zaroori hai" });
    const goal = await Goal.create({
      userId: req.userId, title: title.trim(),
      category, colorHex, deadline: deadline || null,
      priority, progress: progress || 0, why,
      milestones: milestones || [],
    });
    res.status(201).json({ goal });
  } catch { res.status(500).json({ message: "Server error" }); }
});

// PATCH /api/goals/:id — goal update karo
router.patch("/:id", async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });
    if (!goal) return res.status(404).json({ message: "Goal nahi mila" });
    const fields = ["title","category","colorHex","deadline","priority","progress","why","milestones"];
    fields.forEach(f => { if (req.body[f] !== undefined) goal[f] = req.body[f]; });
    await goal.save();
    res.json({ goal });
  } catch { res.status(500).json({ message: "Server error" }); }
});

// PATCH /api/goals/:id/milestone/:msId — milestone toggle
router.patch("/:id/milestone/:msId", async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });
    if (!goal) return res.status(404).json({ message: "Goal nahi mila" });
    const ms = goal.milestones.id(req.params.msId);
    if (!ms) return res.status(404).json({ message: "Milestone nahi mila" });
    ms.done = !ms.done;
    // Auto-update progress from milestones
    const total = goal.milestones.length;
    const done  = goal.milestones.filter(m => m.done).length;
    if (total > 0) goal.progress = Math.round((done / total) * 100);
    await goal.save();
    res.json({ goal });
  } catch { res.status(500).json({ message: "Server error" }); }
});

// DELETE /api/goals/:id — goal delete karo
router.delete("/:id", async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!goal) return res.status(404).json({ message: "Goal nahi mila" });
    res.json({ message: "Goal delete ho gaya" });
  } catch { res.status(500).json({ message: "Server error" }); }
});

module.exports = router;