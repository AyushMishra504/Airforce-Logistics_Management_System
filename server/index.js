const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/squadrons", require("./routes/squadron"));
app.use("/api/aircraft", require("./routes/aircraft"));
app.use("/api/personnel", require("./routes/personnel"));
app.use("/api/maintenance", require("./routes/maintenance"));
app.use("/api/runway", require("./routes/runway"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Military Logistics API is running" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
