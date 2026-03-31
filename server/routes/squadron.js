const router = require("express").Router();
const pool = require("../db/pool");

// GET all squadrons
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM Squadron ORDER BY squadron_id"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single squadron
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM Squadron WHERE squadron_id = $1",
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Squadron not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create squadron
router.post("/", async (req, res) => {
  try {
    const { squadron_name, base_location } = req.body;
    const result = await pool.query(
      "INSERT INTO Squadron (squadron_name, base_location) VALUES ($1, $2) RETURNING *",
      [squadron_name, base_location]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update squadron
router.put("/:id", async (req, res) => {
  try {
    const { squadron_name, base_location } = req.body;
    const result = await pool.query(
      "UPDATE Squadron SET squadron_name = $1, base_location = $2 WHERE squadron_id = $3 RETURNING *",
      [squadron_name, base_location, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Squadron not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE squadron
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM Squadron WHERE squadron_id = $1 RETURNING *",
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Squadron not found" });
    res.json({ message: "Squadron deleted", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
