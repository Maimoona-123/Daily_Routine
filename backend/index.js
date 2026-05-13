// server/index.js
const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
require("dotenv").config();

const authRoutes  = require("./routes/auth.js");
const taskRoutes  = require("./routes/tasks");
const goalRoutes  = require("./routes/goal.js");
const journalRoutes = require("./routes/journal.js")

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth",  authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/journal", journalRoutes);


app.get("/", (req, res) => res.json({ message: "Server chal raha hai ✓" }));

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected!");
    app.listen(PORT, () => console.log(`Server port ${PORT} pe chal raha hai`));
  })
  .catch(err => console.log("MongoDB error:", err.message));