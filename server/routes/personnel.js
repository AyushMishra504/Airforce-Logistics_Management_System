const router = require("express").Router();
const pool = require("../db/pool");

// GET all personnel (with squadron info)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, s.squadron_name, s.base_location
      FROM Personnel p
      LEFT JOIN Squadron s ON p.squadron_id = s.squadron_id
      ORDER BY p.personnel_id
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET engineers only (for maintenance form dropdown)
router.get("/engineers", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT personnel_id, name, rank, role
      FROM Personnel
      WHERE role ILIKE '%engineer%' OR role ILIKE '%technician%' OR role ILIKE '%maintenance%'
      ORDER BY name
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single personnel
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, s.squadron_name
       FROM Personnel p
       LEFT JOIN Squadron s ON p.squadron_id = s.squadron_id
       WHERE p.personnel_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Personnel not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create personnel
router.post("/", async (req, res) => {
  try {
    const { name, rank, role, squadron_id } = req.body;
    const result = await pool.query(
      `INSERT INTO Personnel (name, rank, role, squadron_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, rank, role, squadron_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update personnel
router.put("/:id", async (req, res) => {
  try {
    const { name, rank, role, squadron_id } = req.body;
    const result = await pool.query(
      `UPDATE Personnel SET name = $1, rank = $2, role = $3, squadron_id = $4
       WHERE personnel_id = $5 RETURNING *`,
      [name, rank, role, squadron_id || null, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Personnel not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE personnel
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM Personnel WHERE personnel_id = $1 RETURNING *",
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Personnel not found" });
    res.json({ message: "Personnel deleted", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
