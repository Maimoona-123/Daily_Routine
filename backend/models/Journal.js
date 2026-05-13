const mongoose = require("mongoose");

const JournalSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title:     { type: String, default: "" },
  body:      { type: String, required: true },
  mood:      { type: String, enum: ["amazing","good","okay","low","stormy"], default: "okay" },
  tags:      [{ type: String }],
  prompt:    { type: String, default: "" },
  wordCount: { type: Number, default: 0 },
  isPinned:  { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Journal", JournalSchema);