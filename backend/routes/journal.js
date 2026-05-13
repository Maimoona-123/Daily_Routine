const express = require("express");
const router  = express.Router();
const Journal = require("../models/Journal.js");
const protect = require("../middleware/auth.js");

// GET all entries
router.get("/", protect, async (req, res) => {
  try {
    const entries = await Journal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ entries });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create
router.post("/", protect, async (req, res) => {
  try {
    const { title, body, mood, tags, prompt } = req.body;
    const wordCount = body.trim().split(/\s+/).filter(Boolean).length;
    const entry = await Journal.create({ userId: req.user._id, title, body, mood, tags, prompt, wordCount });
    res.status(201).json({ entry });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH update
router.patch("/:id", protect, async (req, res) => {
  try {
    const entry = await Journal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ message: "Not found" });
    const fields = ["title","body","mood","tags","prompt","isPinned"];
    fields.forEach(f => { if (req.body[f] !== undefined) entry[f] = req.body[f]; });
    if (req.body.body) entry.wordCount = req.body.body.trim().split(/\s+/).filter(Boolean).length;
    await entry.save();
    res.json({ entry });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE
router.delete("/:id", protect, async (req, res) => {
  try {
    await Journal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;