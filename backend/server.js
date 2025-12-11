// server.js
import express from "express";
import mysql from "mysql2/promise"; // <-- use promise wrapper
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import bookmarksRoutes from "./routes/bookmarks.js"; // <-- add bookmarks route

dotenv.config();

const app = express();

// Middleware
app.use(express.json());

// CORS
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// MySQL pool (promise-enabled)
export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test connection
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log("Connected to MySQL database!");
    connection.release();
  } catch (err) {
    console.error("Error connecting to MySQL:", err);
  }
})();

// Routes
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

app.use("/auth", authRoutes);
app.use("/bookmarks", bookmarksRoutes); // <-- mount bookmarks routes

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
