// server/models/Goal.js
const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema({
  text: { type: String, required: true },
  done: { type: Boolean, default: false },
});

const goalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title:      { type: String, required: true, trim: true },
  category:   { type: String, default: "Personal" },
  colorHex:   { type: String, default: "#a8c5b5" },
  deadline:   { type: Date,   default: null },
  priority:   { type: String, enum: ["high","mid","low"], default: "mid" },
  progress:   { type: Number, min: 0, max: 100, default: 0 },
  why:        { type: String, default: "" },
  milestones: [milestoneSchema],
}, { timestamps: true });

module.exports = mongoose.model("Goal", goalSchema);