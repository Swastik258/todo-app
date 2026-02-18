const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const todoRoutes = require("./routes/todoRoutes");

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/todoapp";

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    status: isDbConnected ? "ok" : "degraded",
    database: isDbConnected ? "connected" : "disconnected"
  });
});

app.use("/api/todos", todoRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const connectWithRetry = async (attempt = 1) => {
  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
  } catch (error) {
    const maxAttempts = 10;
    console.error(`MongoDB connection failed (attempt ${attempt}/${maxAttempts}):`, error.message);

    if (attempt >= maxAttempts) {
      process.exit(1);
    }

    setTimeout(() => connectWithRetry(attempt + 1), 3000);
  }
};

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  connectWithRetry();
});
