import express from "express";
import { pool } from "../server.js";
import { authMiddleware } from "../middleware/auth.js"; // JWT verification middleware

const router = express.Router();

// ------------------------------
// GET all bookmarks for the logged-in user
// ------------------------------
router.get("/", authMiddleware, async (req, res) => {
  const userId = req.user.id; // added by authMiddleware
  const sql = "SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC";

  try {
    const [results] = await pool.query(sql, [userId]);
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ------------------------------
// POST a new bookmark
// ------------------------------
router.post("/", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { title, url, description, category } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const sql =
    "INSERT INTO bookmarks (user_id, title, url, description, category, created_at) VALUES (?, ?, ?, ?, ?, NOW())";

  try {
    const [result] = await pool.query(sql, [
      userId,
      title,
      url,
      description || null,
      category || "General",
    ]);

    const insertedBookmark = {
      id: result.insertId,
      userId,
      title,
      url,
      description: description || null,
      category: category || "General",
      createdAt: new Date(),
    };

    res.json(insertedBookmark);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ------------------------------
// PUT update a bookmark
// ------------------------------
router.put("/:id", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { title, url, description, category } = req.body;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM bookmarks WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (rows.length === 0) return res.status(404).json({ error: "Bookmark not found" });

    const sql =
      "UPDATE bookmarks SET title = ?, url = ?, description = ?, category = ? WHERE id = ?";

    await pool.query(sql, [title, url, description || null, category || "General", id]);

    res.json({
      id,
      title,
      url,
      description: description || null,
      category: category || "General",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ------------------------------
// DELETE a bookmark
// ------------------------------
router.delete("/:id", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      "DELETE FROM bookmarks WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Bookmark not found" });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
